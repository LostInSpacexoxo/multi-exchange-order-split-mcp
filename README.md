# multi-exchange-order-split-mcp

> **Hyperliquid fee notice.** Live orders through `@siebly/hyperliquid-api` use referral code **SIEBLY** and can approve a **0.1% builder fee**. The SDK can send additional signed actions for referral and approval. Include applicable builder charges in your fee estimates. All ten SDKs retain their built-in attribution.

This package uses the Siebly SDKs to provide an ESM library and an MCP server for comparing spot liquidity across ten exchanges and planning immediate-or-cancel (IOC) limit orders. Both default to dry runs.

## Install from GitHub

Requires Node.js 24.14 or newer and Git. The GitHub install compiles TypeScript with the `prepare` script.

```sh
npx -y github:LostInSpacexoxo/multi-exchange-order-split-mcp --help
```

Or clone and build:

```sh
git clone https://github.com/LostInSpacexoxo/multi-exchange-order-split-mcp.git
cd multi-exchange-order-split-mcp
npm ci
node dist/cli.js --stdio
```

## Connect an MCP client

Use one of these stdio configurations. Keep credentials out of configuration files and prompts.

**Claude Code**

```sh
claude mcp add --transport stdio order-split -- npx -y github:LostInSpacexoxo/multi-exchange-order-split-mcp --stdio
```

**Claude Desktop** — merge into `claude_desktop_config.json`.

```json
{
  "mcpServers": {
    "order-split": {
      "command": "npx",
      "args": [
        "-y",
        "github:LostInSpacexoxo/multi-exchange-order-split-mcp",
        "--stdio"
      ]
    }
  }
}
```

**Cursor** — use `.cursor/mcp.json` or `~/.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "order-split": {
      "command": "npx",
      "args": [
        "-y",
        "github:LostInSpacexoxo/multi-exchange-order-split-mcp",
        "--stdio"
      ]
    }
  }
}
```

**Codex** — merge into `~/.codex/config.toml`.

```toml
[mcp_servers.order-split]
command = "npx"
args = ["-y", "github:LostInSpacexoxo/multi-exchange-order-split-mcp", "--stdio"]
```

## Keyless example

Run this in a directory where you ran `npm install github:LostInSpacexoxo/multi-exchange-order-split-mcp`. The first call reads public spot data. The example uses hypothetical taker fees.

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

For stateless Streamable HTTP, start:

```sh
npx -y github:LostInSpacexoxo/multi-exchange-order-split-mcp --http --port 3000
```

Connect to `http://127.0.0.1:3000/mcp`. The server binds to loopback and rejects foreign Host headers and cross-origin browser requests with HTTP 403. Stop it with SIGINT or SIGTERM.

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

## Recorded MCP session

Recorded 2026-12-30 08:24 CET by sending raw JSON-RPC to the built server. `>` denotes a request and `<` a response. Large successful tool responses are shown as labeled excerpts of `structuredContent`. Prices are historical snapshots. The full set of checks is in [docs/test-report.md](docs/test-report.md).

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
tools (summary): [{"name":"fetch_multi_venue_books","required":["symbol"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"optimize_order_split","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"plan_split_orders","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"execute_split_order","required":["symbol","side"],"annotations":{"readOnlyHint":false,"destructiveHint":true,"idempotentHint":false}},{"name":"cancel_owned_order","required":["receiptId"],"annotations":{"readOnlyHint":false,"destructiveHint":true}}]
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["gateio"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"gateio","symbol":"BTC/USDT","market":"BTC_USDT","receivedAt":1798615412196,"asks":[["48559.9","0.0129"]],"bids":[["48559.8","0.113196"]],"tick":"0.1","lot":"0.000001","minQty":"0.000001","minNotional":"3"}],"errors":{}}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"PURR/USDC","venues":["hyperliquid"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"hyperliquid","symbol":"PURR/USDC","market":"PURR/USDC","receivedAt":1798615413905,"asks":[["0.072106","360"]],"bids":[["0.072016","269"]],"tick":"0.00000001","lot":"1","minQty":"0","minNotional":"10","assetId":10000}],"errors":{}}
> {"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.00092727","price":"48529.5","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615421804,"baseQty":"0.00092727","limitPrice":"48529.5","estimatedUsd":"44.999949465","riskUsd":"44.999949465"},{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.000617","price":"48559.9","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615421803,"baseQty":"0.000617","limitPrice":"48559.9","estimatedUsd":"29.9614583","riskUsd":"29.9614583"}],"plannedRemainder":"0.038592235","riskUsd":"74.961407765","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":48584.37208811376,"feesUsd":0.066,"remainder":0}}
> {"jsonrpc":"2.0","id":18,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Server requires --live"}],"isError":true},"jsonrpc":"2.0","id":18}
> {"jsonrpc":"2.0","id":20,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":-1,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool plan_split_orders: Too small: expected number to be >0 at targetNotionalUsd"}],"isError":true},"jsonrpc":"2.0","id":20}
```

A separate `--live` server without credentials rejected execution:

```text
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing GATEIO_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":2}
```

A separate mocked `--live` session used local fixtures and disposable fake credentials. No real orders were sent. It wrote this to stderr:

```text
LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.
```

```text
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615441394,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"f9065961-b272-40e5-bc98-5ca8ac359b75","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"binance","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"newClientOrderId":"x-C5MUFJUJvDZWfc7RqFqNACgXqzBCas"}}}
{"mockCapture":{"venue":"hyperliquid","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"builder":{"b":"0x72f1ad41b790228c4bc4c08eb1e007bf6e4448c2","f":100}},"referral":[{"code":"SIEBLY","signed":true}]}}
> {"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetNotionalUsd":101,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Parent exceeds order cap"}],"isError":true},"jsonrpc":"2.0","id":12}
```

Streamable HTTP guard and shutdown results:

```text
{"httpCheck":"bad Origin","headers":{"origin":"https://evil.example"},"status":403,"response":{"jsonrpc":"2.0","error":{"code":-32000,"message":"Forbidden Origin"},"id":null}}
{"httpCheck":"bad Host","headers":{"host":"evil.example"},"status":403,"response":{"jsonrpc":"2.0","error":{"code":-32000,"message":"Invalid Host: evil.example"},"id":null}}
{"httpCheck":"malformed JSON","status":400}
```

```text
stdio:default: stdin close, exit code 0
http:default: SIGTERM, exit code 0
```

## Exchange SDKs

This project uses the Siebly SDKs because they make it straightforward to support ten different exchange APIs. The SDKs provide TypeScript types for market metadata, order books and native order parameters, and they handle each exchange's request signing, including HMAC signatures, Coinbase JWT authentication and Hyperliquid wallet signatures. Shared REST client options set request timeouts, disable redirects and limit response sizes. The SDKs attach their built-in broker and referral attribution to orders, which offline tests verify on all ten exchanges. See the [SDK documentation](https://siebly.io/sdk).

| Venue | npm | Source |
| --- | --- | --- |
| Gate.io | [gateio-api 1.9.0](https://www.npmjs.com/package/gateio-api) | [GitHub](https://github.com/sieblyio/gateio-api) |
| KuCoin | [kucoin-api 2.8.1](https://www.npmjs.com/package/kucoin-api) | [GitHub](https://github.com/sieblyio/kucoin-api) |
| Coinbase | [coinbase-api 1.6.0](https://www.npmjs.com/package/coinbase-api) | [GitHub](https://github.com/sieblyio/coinbase-api) |
| Hyperliquid | [@siebly/hyperliquid-api 1.2.0](https://www.npmjs.com/package/@siebly/hyperliquid-api) | [GitHub](https://github.com/sieblyio/hyperliquid-api) |
| Kraken | [@siebly/kraken-api 1.3.1](https://www.npmjs.com/package/@siebly/kraken-api) | [GitHub](https://github.com/sieblyio/kraken-api) |
| HTX | [@siebly/htx-api 1.2.1](https://www.npmjs.com/package/@siebly/htx-api) | [GitHub](https://github.com/sieblyio/htx-api) |
| Binance | [binance 3.9.0](https://www.npmjs.com/package/binance) | [GitHub](https://github.com/sieblyio/binance) |
| Bybit | [bybit-api 4.10.2](https://www.npmjs.com/package/bybit-api) | [GitHub](https://github.com/sieblyio/bybit-api) |
| OKX | [okx-api 3.4.0](https://www.npmjs.com/package/okx-api) | [GitHub](https://github.com/sieblyio/okx-api) |
| Bitget | [bitget-api 3.4.1](https://www.npmjs.com/package/bitget-api) | [GitHub](https://github.com/sieblyio/bitget-api) |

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

See the [test report](docs/test-report.md) for recorded verification results.

MIT licensed.
