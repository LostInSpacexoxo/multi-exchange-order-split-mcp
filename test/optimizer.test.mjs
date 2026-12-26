import test from "node:test";
import assert from "node:assert/strict";
import { optimizeOrderSplit } from "../dist/index.js";

const book = (venue, asks, bids = [["98", "10"]]) => ({
  venue,
  symbol: "BTC/USDT",
  market: "BTCUSDT",
  tick: "0.01",
  lot: "0.01",
  minQty: "0",
  minNotional: "0",
  asks,
  bids,
  receivedAt: Date.now(),
});
const books = [
  book("bybit", [
    ["100", "1"],
    ["104", "5"],
  ]),
  book(
    "binance",
    [["101", "8"]],
    [
      ["99", "2"],
      ["97", "10"],
    ],
  ),
];
const order = { symbol: "BTCUSDT", side: "buy", targetBaseQty: 2 };
test("walks marginal depth and beats the best complete single book", () => {
  const r = optimizeOrderSplit(order, books);
  assert.equal(r.vwap, 100.5);
  assert.equal(r.bestSingle.venue, "binance");
  assert.equal(r.bestSingle.vwap, 101);
  assert.ok(Math.abs(r.savingsBps - 5000 / 101) < 1e-8);
  assert.equal(r.remainder, 0);
});
test("fees change priority and proceeds, caps apply to the requested denomination", () => {
  const r = optimizeOrderSplit(
    { ...order, side: "sell", feeBps: { binance: 200 }, maxVenueShare: 0.75 },
    books,
  );
  assert.equal(r.children[0].venue, "bybit");
  assert.equal(r.children[0].baseQty, "1.5");
  assert.equal(r.effectiveVwap, 97.755);
  assert.equal(r.feesUsd, 0.99);
  const n = optimizeOrderSplit(
    {
      symbol: "BTC-USDT",
      side: "buy",
      targetNotionalUsd: 200,
      maxVenueShare: 0.4,
    },
    books,
  );
  assert.equal(n.remainder, 40);
  assert.equal(n.children[0].notionalUsd, 80);
});
test("shortfall, empty books and invalid parents", () => {
  const r = optimizeOrderSplit({ ...order, targetBaseQty: 20 }, books);
  assert.equal(r.remainder, 6);
  assert.equal(r.bestSingle, null);
  assert.equal(r.savingsBps, null);
  assert.equal(optimizeOrderSplit(order, []).remainder, 2);
  for (const delta of [
    { targetBaseQty: 0 },
    { targetNotionalUsd: 10 },
    { maxVenueShare: 2 },
    { feeBps: { fake: 1 } },
  ])
    assert.throws(() => optimizeOrderSplit({ ...order, ...delta }, books));
  assert.throws(() => optimizeOrderSplit(order, [books[0], books[0]]));
});
