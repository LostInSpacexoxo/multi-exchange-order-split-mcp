import "./redirect.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { Journal } from "../dist/journal.js";
import { executeSplitOrder, cancelOwnedOrder } from "../dist/index.js";
import { mock, publicData } from "./mock.mjs";
function temporary(t) {
  const dir = mkdtempSync(join(tmpdir(), "split-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  process.env.SPLIT_JOURNAL = join(dir, "journal.db");
}
test("batch caps, open slots and rolling limits persist across handles and UTC rollover", (t) => {
  temporary(t);
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 1, 1, 20) });
  const first = new Journal(),
    second = new Journal();
  t.after(() => {
    first.close();
    second.close();
  });
  const row = (riskUsd) => ({
    owner: "local",
    venue: "bybit",
    market: "BTCUSDT",
    receivedAt: Date.now(),
    riskUsd,
  });
  const fill = (amount) => {
    const [receipt] = first.reserve([row(amount)]);
    first.record(receipt, "42");
    first.markClosed(receipt);
  };
  assert.throws(() => first.reserve([row(50), row(50.0000001)]), /cap/);
  assert.throws(
    () => first.reserve([{ ...row(50), receivedAt: Date.now() - 20000 }]),
    /stale/,
  );
  fill(100);
  fill(100);
  fill(50);
  assert.throws(() => second.reserve([row(1)]), /cap/);
  t.mock.timers.tick(3600001);
  fill(100);
  fill(100);
  fill(50);
  t.mock.timers.tick(3600001);
  assert.throws(() => second.reserve([row(1)]), /cap/);
  t.mock.timers.tick(7200000);
  second.reserve([row(10), row(10), row(10)]);
  assert.throws(() => first.reserve([row(10)]), /cap/);
});
const input = {
  symbol: "BTCUSDT",
  venues: ["binance"],
  targetNotionalUsd: 20,
  side: "buy",
};
const live = { live: true };
test("only matching owners can cancel and only a terminal read releases a receipt", async (t) => {
  temporary(t);
  let status = "NEW",
    id = 42;
  const s = await mock((call) =>
    call.path === "/api/v3/order" ? { orderId: id, status } : publicData(call),
  );
  t.after(s.close);
  delete process.env.BINANCE_API_KEY;
  assert.equal((await executeSplitOrder(input, live)).dryRun, true);
  const request = { ...input, ...live };
  await assert.rejects(executeSplitOrder(request), /--live/);
  await assert.rejects(executeSplitOrder(request, live), /BINANCE_API_KEY/);
  process.env.BINANCE_API_KEY = randomUUID();
  process.env.BINANCE_API_SECRET = randomUUID();
  await assert.rejects(
    executeSplitOrder({ ...request, targetNotionalUsd: 101 }, live),
    /cap/,
  );
  assert.ok(s.calls.every((c) => c.method === "GET"));
  const { receipts } = await executeSplitOrder(request, live);
  assert.equal(receipts[0].state, "unverified");
  const ref = { receiptId: receipts[0].receiptId, live: true };
  await assert.rejects(cancelOwnedOrder(ref), /--live/);
  await assert.rejects(
    cancelOwnedOrder({ ...ref, receiptId: randomUUID() }, live),
    /No open/,
  );
  const prev = process.env.BINANCE_API_SECRET;
  process.env.BINANCE_API_SECRET = randomUUID();
  await assert.rejects(cancelOwnedOrder(ref, live), /match/);
  process.env.BINANCE_API_SECRET = prev;
  assert.equal(
    (await cancelOwnedOrder({ receiptId: ref.receiptId }, live)).dryRun,
    true,
  );
  assert.equal(s.calls.filter((c) => c.method === "DELETE").length, 0);
  status = "CANCELED";
  id = 43;
  assert.equal((await cancelOwnedOrder(ref, live)).verifiedClosed, false);
  id = 42;
  assert.equal((await cancelOwnedOrder(ref, live)).verifiedClosed, true);
  await assert.rejects(cancelOwnedOrder(ref, live), /No open/);
  assert.equal(s.calls.find((c) => c.method === "DELETE").query.orderId, "42");
});
test("concurrent ambiguous submissions stay reserved, even after restart", async (t) => {
  temporary(t);
  process.env.BINANCE_API_KEY = randomUUID();
  process.env.BINANCE_API_SECRET = randomUUID();
  const s = await mock((c) =>
    c.path === "/api/v3/order" ? {} : publicData(c),
  );
  t.after(s.close);
  const run = () => executeSplitOrder({ ...input, ...live }, live);
  const results = await Promise.allSettled([run(), run(), run(), run()]);
  assert.equal(
    results.filter((r) => r.value?.receipts[0].state === "unknown").length,
    3,
  );
  await assert.rejects(run(), /cap/);
  assert.equal(s.calls.filter((c) => c.method === "POST").length, 3);
});
test("a multi-level IOC cannot spend more than the allocated quote budget at its limit", async (t) => {
  const s = await mock((c) =>
    c.path === "/api/v3/depth"
      ? {
          asks: [
            ["100", "0.1"],
            ["125", "1"],
          ],
          bids: [["99", "2"]],
        }
      : publicData(c),
  );
  t.after(s.close);
  const plan = await executeSplitOrder(input);
  assert.equal(plan.allocation.baseQty, "0.18");
  assert.equal(plan.orders[0].baseQty, "0.16");
  assert.equal(plan.orders[0].limitPrice, "125");
  assert.equal(plan.riskUsd, "20");
  assert.equal(plan.plannedRemainder, "2.5");
});
test("lossy numeric IDs are never used as ownership evidence", async (t) => {
  temporary(t);
  process.env.BINANCE_API_KEY = randomUUID();
  process.env.BINANCE_API_SECRET = randomUUID();
  const s = await mock((c) =>
    c.path === "/api/v3/order"
      ? { orderId: "9007199254740993" }
      : publicData(c),
  );
  t.after(s.close);
  const {
    receipts: [r],
  } = await executeSplitOrder({ ...input, ...live }, live);
  assert.equal(r.state, "unknown");
  await assert.rejects(
    cancelOwnedOrder({ receiptId: r.receiptId, ...live }, live),
    /No open/,
  );
  assert.equal(s.calls.filter((c) => c.path === "/api/v3/order").length, 1);
});
test("a closure journal failure leaves sibling receipts intact", async (t) => {
  temporary(t);
  for (const v of ["BINANCE", "GATEIO"]) {
    process.env[v + "_API_KEY"] = randomUUID();
    process.env[v + "_API_SECRET"] = randomUUID();
  }
  const s = await mock((c) => {
    if (c.path === "/api/v3/order") return { orderId: 42, status: "FILLED" };
    if (c.path.startsWith("/api/v4/spot/orders"))
      return { id: "43", status: "closed" };
    return publicData(c);
  });
  t.after(s.close);
  const original = Journal.prototype.markClosed;
  t.mock.method(Journal.prototype, "markClosed", function (receipt) {
    if (this.owned(receipt).venue === "gateio") throw new Error("write failed");
    original.call(this, receipt);
  });
  const { receipts } = await executeSplitOrder(
    { ...input, ...live, venues: ["gateio", "binance"], maxVenueShare: 0.5 },
    live,
  );
  assert.deepEqual(
    receipts.map((r) => r.state),
    ["unverified", "closed"],
  );
  assert.equal(receipts[1].orderId, "42");
});
