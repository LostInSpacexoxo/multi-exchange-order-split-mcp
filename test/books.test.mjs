import "./redirect.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { fetchMultiVenueBooks, venues } from "../dist/index.js";
import { mock, publicData } from "./mock.mjs";
test("ten real SDKs normalize public spot markets independently", async (t) => {
  let fail = false;
  const s = await mock((call) =>
    fail && call.path === "/market/depth"
      ? { status: "error" }
      : publicData(call),
  );
  t.after(s.close);
  const r = await fetchMultiVenueBooks({ symbol: "btc/usdt" });
  assert.deepEqual(r.errors, {});
  assert.deepEqual(
    r.books.map((b) => b.venue),
    venues,
  );
  for (const b of r.books) {
    assert.deepEqual(b.asks[0], ["100", "1"]);
    assert.deepEqual(b.bids[0], ["99", "2"]);
    assert.equal(b.lot, "0.001");
    assert.equal(b.tick, b.venue === "hyperliquid" ? "0.00001" : "0.01");
  }
  assert.equal(
    s.calls.find((c) => c.path.endsWith("market-symbols")).query.symbols,
    undefined,
  );
  fail = true;
  const partial = await fetchMultiVenueBooks({
    symbol: "BTCUSDT",
    venues: ["htx", "binance"],
  });
  assert.deepEqual(Object.keys(partial.errors), ["htx"]);
  assert.equal(partial.books[0].venue, "binance");
});
