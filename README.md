# multi-exchange-order-split-mcp

```sh
npm install multi-exchange-order-split-mcp
npx multi-exchange-order-split-mcp --stdio
```

Install from GitHub with `npm install github:LostInSpacexoxo/multi-exchange-order-split-mcp`. Use Node.js 24.14 or newer. This package provides an ESM library and an MCP server for comparing spot liquidity and planning immediate-or-cancel (IOC) limit orders. Both default to dry runs.

**Hyperliquid fee notice.** On live orders, `@siebly/hyperliquid-api` sets a referral code and can approve a **0.1% builder fee**. The SDK can send additional signed actions for referral and approval. Include applicable builder charges in your fee estimates. All ten SDKs retain their built-in attribution.

## Keyless example

Run this in a directory with the package installed. The first call reads public spot data. The example uses hypothetical taker fees.

```sh
node --input-type=module <<'JS'
import {
  fetchMultiVenueBooks, optimizeOrderSplit, planSplitOrders
} from "multi-exchange-order-split-mcp"

const market = { symbol: "BTC/USDT", venues: ["gateio", "kucoin", "okx"] }
const { books, errors } = await fetchMultiVenueBooks(market)
console.log(errors)
const parent = {
  ...market, side: "buy", targetNotionalUsd: 75,
  feeBps: { gateio: 10, kucoin: 8, okx: 10 }, maxVenueShare: 0.6
}
const split = optimizeOrderSplit(parent, books)
console.table(split.children)
console.log(split.bestSingle, split.savingsBps, split.remainder)
const plan = await planSplitOrders(parent)
console.dir(plan.orders, { depth: null })
console.log(plan.issues, plan.plannedRemainder)
JS
```

## MCP

Use command `npx` with arguments `["-y", "multi-exchange-order-split-mcp", "--stdio"]` in a local MCP client. For stateless Streamable HTTP, start `npx multi-exchange-order-split-mcp --http --port 3000` and connect to `http://127.0.0.1:3000/mcp`. The server binds to loopback. Stop it with SIGINT or SIGTERM.

| Tool | Inputs and result |
| --- | --- |
| `fetch_multi_venue_books` | `symbol` and optional `venues`. Returns sorted price and base-size pairs, increments, minima and per-venue errors. |
| `optimize_order_split` | Parent order. Returns continuous allocation, individual and aggregate prices, costs, slippage and benchmark. |
| `plan_split_orders` | Parent order. Refetches depth and returns rounded IOC orders, SDK parameters, risk amounts, issues and remainder. |
| `execute_split_order` | Parent order and optional `live`. Replans from public data on every call. Live results include one local receipt per submission attempt. |
| `cancel_owned_order` | Local `receiptId` and optional `live`. Previews by default. Live cancellation checks the venue for terminal status. |

Example arguments for `optimize_order_split` or `plan_split_orders` follow.

```json
{
  "symbol": "BTC/USD",
  "venues": ["coinbase", "kraken"],
  "side": "sell",
  "targetBaseQty": 0.0004,
  "feeBps": { "coinbase": 25, "kraken": 20 },
  "maxVenueShare": 0.7
}
```

### How allocation works

- Use one spot pair with a USD, USDT or USDC quote. Compact and separated forms such as `BTCUSDT` and `BTC-USDT` work. The model assumes dollar parity, with no currency conversion or depeg protection. It does not merge different quotes or wrapped assets. Kraken maps BTC to XBT. Hyperliquid uses listed spot token names, for example `PURR/USDC`.
- Omit `venues` to query all ten concurrently. A failed, unsupported or invalid market contributes an error and no liquidity. Other markets can still fill the order. Snapshots are asynchronous and depth is finite.
- Choose `buy` or `sell` and supply exactly one positive `targetBaseQty` or `targetNotionalUsd`. The latter measures gross quote value before fees. Fees default to zero and accept 0–1000 basis points per venue. Set `maxVenueShare` in (0, 1] to cap each venue as a fraction of the parent target in its selected units.
- The optimizer merges marginal asks or bids using price times one plus the fee rate for buys or one minus the fee rate for sells. With fixed gross quote it iteratively ranks the fee-adjusted cost relative to the current VWAP per quote dollar. The continuous solution precedes lot rounding. Slippage uses the midpoint of the highest bid and lowest ask across books. Positive slippage is adverse. Effective metrics include fees.
- The single-venue benchmark ignores the share cap and must cover the split's filled amount. Savings are the favorable effective VWAP difference divided by the benchmark effective VWAP in basis points. A binding cap can make savings negative. Both benchmark and savings are null when no single venue has sufficient depth.
- The planner rounds each quantity down to its lot, re-walks the book to set a worst-level limit, and checks tick precision and minimums. For quote-sized buys it limits the entire child at its worst price to the allocated gross budget. It leaves residuals unallocated. `allocation.remainder` measures continuous shortfall and `plannedRemainder` includes rounding and budget adjustments. SDKs generate IDs and attribution at submission. The HTX account field is a placeholder until live submission.

## Live safeguards

Only enable live trading for trusted clients. Use trade-only credentials without withdrawal permissions. Keep credentials and bearer values in the server environment and out of tool arguments. The CLI requires `--live` and the individual execute or cancel request must specify `live: true`. The ESM functions `executeSplitOrder` and `cancelOwnedOrder` require a separate second argument `{ live: true }` in addition to the request flag. For an embedded MCP server use `createServer({ live: true })` only with a trusted transport.

HTTP requires `MCP_BEARER_TOKEN` in live mode and enforces it whenever set. Send it in the Authorization header with the Bearer scheme. Anyone with that value can use all enabled tools. Keep the listener private.

| Venue IDs | Required server environment |
| --- | --- |
| `gateio`, `kraken`, `binance`, `bybit` | Uppercase venue prefix followed by `_API_KEY` and `_API_SECRET` |
| `kucoin`, `okx`, `bitget` | Same two variables plus the venue's `_PASSPHRASE` |
| `coinbase` | `COINBASE_API_KEY` and `COINBASE_API_SECRET` for Advanced Trade |
| `htx` | `HTX_API_KEY`, `HTX_API_SECRET` and `HTX_ACCOUNT_ID` |
| `hyperliquid` | `HYPERLIQUID_PRIVATE_KEY` |

Live execution checks all selected children for credentials and plan issues before reserving the batch. The journal enforces **$100 per parent, $250 per rolling hour, $500 per UTC day and three open or pending children**. Reservations use buy limit value or sell quantity valued at the snapshot's best bid, rounded up to microdollars. These limits cover estimated order notional before fees. Sale proceeds can increase with price improvement. Books older than 15 seconds from local request start are rejected. There is no balance check or guarantee of a fill. A partial plan may execute. Each venue acts independently and a new call may choose different prices or venues.

The SQLite journal defaults to `~/.order-split/orders.sqlite`. Set `SPLIT_JOURNAL` to a persistent local file to change it. Use one protected file across processes sharing limits. A different file has independent limits and ownership history. The journal stores credential fingerprints, receipt IDs, order identifiers and reservations. Protect the file and retain it across restarts.

A `closed` receipt confirms a terminal state, which may include a fill. Recheck `unverified` receipts with `cancel_owned_order` using the same credentials. Only a verified terminal status releases the open slot. Hourly and daily reservations remain charged. For `unknown` or `unrecorded`, stop trading and reconcile against exchange history and the journal before taking further action. These attempts remain reserved. There is no automatic retry or cancellation by arbitrary exchange ID.

## Development

```sh
npm ci
npm run typecheck
npm run build
npm run lint
npm test
npm run verify:package
```

Offline tests redirect SDK requests to local fixtures and use ephemeral signing material. Package verification requires npm registry access and tar. It scans the archive and checks an isolated CLI, ESM and strict TypeScript installation.

Run `RUN_LIVE_TESTS=1 npm run test:live` only when public network calls are intended. It initializes both MCP transports, lists tools and checks public books for every venue without credentials or trades. It exits unsuccessfully if the gate is unset or any check fails. Regional restrictions and exchange availability can affect the results.

MIT licensed.
