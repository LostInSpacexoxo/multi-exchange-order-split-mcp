import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mock, publicData } from "./mock.mjs";
import { session } from "../scripts/session.mjs";

test("CLI validates options, discloses fees and refuses unauthenticated live HTTP", () => {
  function cli(...args) {
    return spawnSync(process.execPath, ["dist/cli.js", ...args], {
      env: {},
      encoding: "utf8",
    });
  }
  assert.match(cli("--help").stdout, /--stdio/);
  assert.equal(cli("--stdio", "--http").status, 1);
  assert.equal(cli("--http", "--port", "70000").status, 1);
  const r = cli("--http", "--live");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /referral code.*0\.1% builder fee/);
  assert.match(r.stderr, /MCP_BEARER_TOKEN/);
});
for (const mode of ["stdio", "http"])
  test("MCP " + mode + " initializes, lists, calls and closes", async (t) => {
    const s = await mock(publicData);
    t.after(s.close);
    const live = mode === "http";
    const env = {
      MOCK_PORT: process.env.MOCK_PORT,
      ...(live ? { MCP_BEARER_TOKEN: randomUUID() } : {}),
    };
    await session(
      mode,
      async (client, tools, url) => {
        assert.deepEqual(tools.map((t) => t.name).sort(), [
          "cancel_owned_order",
          "execute_split_order",
          "fetch_multi_venue_books",
          "optimize_order_split",
          "plan_split_orders",
        ]);
        if (url) {
          const forbiddenOrigin = await fetch(url, {
            method: "POST",
            headers: {
              Origin: "https://evil.example",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "tools/list",
            }),
          });
          assert.equal(forbiddenOrigin.status, 403);
          assert.equal((await fetch(url, { method: "POST" })).status, 401);
          assert.equal(
            (
              await fetch(url, {
                headers: { Authorization: "Bearer " + randomUUID() },
              })
            ).status,
            401,
          );
        }
        const args = { symbol: "BTCUSDT", venues: ["gateio", "binance"] };
        const order = { ...args, side: "buy", targetNotionalUsd: 25 };
        const call = (name, input) =>
          client.callTool({ name, arguments: input });
        const books = await call("fetch_multi_venue_books", {
          symbol: args.symbol,
        });
        assert.equal(books.structuredContent.books.length, 10);
        const split = await call("optimize_order_split", {
          ...order,
          feeBps: { gateio: 10 },
        });
        assert.equal(split.structuredContent.children[0].venue, "binance");
        const plan = await call("plan_split_orders", order);
        assert.equal(
          plan.structuredContent.orders[0].params.time_in_force,
          "ioc",
        );
        const dry = await call("execute_split_order", order);
        assert.equal(dry.structuredContent.dryRun, true);
        assert.ok(
          (await call("execute_split_order", { ...order, live: true })).isError,
        );
        assert.ok(
          (await call("cancel_owned_order", { orderId: "anything" })).isError,
        );
        assert.ok(
          (await call("plan_split_orders", { ...order, targetBaseQty: 2 }))
            .isError,
        );
        assert.ok(s.calls.every((r) => publicData(r) !== undefined));
      },
      { env, preload: ["--import", "./test/redirect.mjs"], live },
    );
  });
