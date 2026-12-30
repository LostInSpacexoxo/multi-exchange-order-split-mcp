# Verification summary

Commands: npm ci, npm run build, npm run typecheck, npm run lint, npm test, RUN_LIVE_TESTS=1 npm run test:live, npm run verify:package.

```text
ci exit=0
build exit=0
typecheck exit=0
lint exit=0
test exit=0
live exit=0
package exit=0
```

## Offline tests

```text
✔ ten real SDKs normalize public spot markets independently (109.121538ms)
✔ walks marginal depth and beats the best complete single book (8.048751ms)
✔ fees change priority and proceeds, caps apply to the requested denomination (5.413803ms)
✔ shortfall, empty books and invalid parents (2.765602ms)
✔ batch caps, open slots and rolling limits persist across handles and UTC rollover (69.33082ms)
✔ only matching owners can cancel and only a terminal read releases a receipt (77.059614ms)
✔ concurrent ambiguous submissions stay reserved, even after restart (21.909002ms)
✔ a multi-level IOC cannot spend more than the allocated quote budget at its limit (3.910589ms)
✔ lossy numeric IDs are never used as ownership evidence (7.281734ms)
✔ a closure journal failure leaves sibling receipts intact (23.647232ms)
✔ CLI validates options, discloses fees and refuses unauthenticated live HTTP (2072.173113ms)
✔ MCP stdio initializes, lists, calls and closes (604.430479ms)
✔ MCP http initializes, lists, calls and closes (672.076626ms)
✔ gateio signs, preserves SDK attribution, cancels and verifies closure (59.387445ms)
✔ kucoin signs, preserves SDK attribution, cancels and verifies closure (37.037021ms)
✔ coinbase signs, preserves SDK attribution, cancels and verifies closure (17.295008ms)
✔ hyperliquid signs, preserves SDK attribution, cancels and verifies closure (58.802711ms)
✔ kraken signs, preserves SDK attribution, cancels and verifies closure (10.480576ms)
✔ htx signs, preserves SDK attribution, cancels and verifies closure (8.659369ms)
✔ binance signs, preserves SDK attribution, cancels and verifies closure (13.23046ms)
✔ bybit signs, preserves SDK attribution, cancels and verifies closure (9.606245ms)
✔ okx signs, preserves SDK attribution, cancels and verifies closure (8.067309ms)
✔ bitget signs, preserves SDK attribution, cancels and verifies closure (7.759478ms)
ℹ tests 23
ℹ suites 0
ℹ pass 23
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3591.42926
```

## Live keyless tests

```text
stdio gateio PASS
stdio kucoin PASS
stdio coinbase PASS
stdio hyperliquid PASS
stdio kraken PASS
stdio htx PASS
stdio binance PASS
stdio bybit PASS
stdio okx PASS
stdio bitget PASS
http gateio PASS
http kucoin PASS
http coinbase PASS
http hyperliquid PASS
http kraken PASS
http htx PASS
http binance PASS
http bybit PASS
http okx PASS
http bitget PASS
```

## Package verification

```text
Scanned 23 packed files
Installed CLI, ESM and strict TypeScript consumer passed
```

# Raw MCP verification — 2026-12-30 08:24 CET

Recorded with a raw JSON-RPC client against the built server over stdio and Streamable HTTP. Default sessions read live public market data without credentials. Separate mocked sessions used disposable fake credentials, redirected exchange requests to a local server and blocked external sockets. No real orders were sent.

Raw session checks: **184/184 passed**.

## stdio:default

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
tools (summary): [{"name":"fetch_multi_venue_books","required":["symbol"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"optimize_order_split","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"plan_split_orders","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"execute_split_order","required":["symbol","side"],"annotations":{"readOnlyHint":false,"destructiveHint":true,"idempotentHint":false}},{"name":"cancel_owned_order","required":["receiptId"],"annotations":{"readOnlyHint":false,"destructiveHint":true}}]
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["gateio"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"gateio","symbol":"BTC/USDT","market":"BTC_USDT","receivedAt":1798615412196,"asks":[["48559.9","0.0129"]],"bids":[["48559.8","0.113196"]],"tick":"0.1","lot":"0.000001","minQty":"0.000001","minNotional":"3"}],"errors":{}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["kucoin"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"kucoin","symbol":"BTC/USDT","market":"BTC-USDT","receivedAt":1798615413612,"asks":[["48531.3","0.01611198"]],"bids":[["48531.2","0.00928713"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00001","minNotional":"0.1"}],"errors":{}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USD","venues":["coinbase"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"coinbase","symbol":"BTC/USD","market":"BTC-USD","receivedAt":1798615413825,"asks":[["48511.97","0.03567149"]],"bids":[["48511.96","0.02489249"]],"tick":"0.01","lot":"0.00000001","minQty":"0.00000001","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"PURR/USDC","venues":["hyperliquid"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"hyperliquid","symbol":"PURR/USDC","market":"PURR/USDC","receivedAt":1798615413905,"asks":[["0.072106","360"]],"bids":[["0.072016","269"]],"tick":"0.00000001","lot":"1","minQty":"0","minNotional":"10","assetId":10000}],"errors":{}}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USD","venues":["kraken"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"kraken","symbol":"BTC/USD","market":"XBTUSD","receivedAt":1798615416715,"asks":[["48512.1","0.622"]],"bids":[["48512","0.013"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00006","minNotional":"0.5"}],"errors":{}}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["htx"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"htx","symbol":"BTC/USDT","market":"btcusdt","receivedAt":1798615416855,"asks":[["48522.16","0.02061"]],"bids":[["48522.15","0.002166"]],"tick":"0.01","lot":"0.000001","minQty":"0.00001","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["binance"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"binance","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615417725,"asks":[["48560.01","18.30375"]],"bids":[["48560","2.27054"]],"tick":"0.01","lot":"0.00001","minQty":"0.00001","minNotional":"5"}],"errors":{}}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["bybit"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"bybit","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615418686,"asks":[["48555","0.460929"]],"bids":[["48554.9","0.614715"]],"tick":"0.1","lot":"0.000001","minQty":"0.000001","minNotional":"5"}],"errors":{}}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["okx"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"okx","symbol":"BTC/USDT","market":"BTC-USDT","receivedAt":1798615419770,"asks":[["48560.6","0.4093"]],"bids":[["48560.5","0.46219752"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00001","minNotional":"0"}],"errors":{}}
> {"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["bitget"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"bitget","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615419998,"asks":[["48558.76","1.384208"]],"bids":[["48558.75","0.229777"]],"tick":"0.01","lot":"0.000001","minQty":"0","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"optimize_order_split","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (selected fields): {"symbol":"BTC/USDT","side":"buy","baseQty":"0.001545064735299213786148970502395721599471569295","notionalUsd":75,"feesUsd":0.066,"effectiveVwap":48584.37208811376,"children":[{"venue":"kucoin","grossQuote":"45","limitPrice":"48529.5","baseQty":"0.000927271041325379408401075634407937440113745247","notionalUsd":45,"feesUsd":0.036,"feeBps":8,"vwap":48529.5,"effectiveVwap":48568.3236,"slippageBps":-3.192913791327634,"effectiveSlippageBps":4.804531877639303},{"venue":"gateio","grossQuote":"30","limitPrice":"48559.9","baseQty":"0.000617793693973834377747894867987784159357824048","notionalUsd":30,"feesUsd":0.03,"feeBps":10,"vwap":48559.9,"effectiveVwap":48608.4599,"slippageBps":3.069317128437532,"effectiveSlippageBps":13.07238644556597}],"remainder":0,"savingsBps":-3.304311725052383,"errors":{}}
> {"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.00092727","price":"48529.5","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615421804,"baseQty":"0.00092727","limitPrice":"48529.5","estimatedUsd":"44.999949465","riskUsd":"44.999949465"},{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.000617","price":"48559.9","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615421803,"baseQty":"0.000617","limitPrice":"48559.9","estimatedUsd":"29.9614583","riskUsd":"29.9614583"}],"plannedRemainder":"0.038592235","riskUsd":"74.961407765","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":48584.37208811376,"feesUsd":0.066,"remainder":0}}
> {"jsonrpc":"2.0","id":15,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.00092727","price":"48529.5","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615422340,"baseQty":"0.00092727","limitPrice":"48529.5","estimatedUsd":"44.999949465","riskUsd":"44.999949465"},{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.000617","price":"48559.9","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615422339,"baseQty":"0.000617","limitPrice":"48559.9","estimatedUsd":"29.9614583","riskUsd":"29.9614583"}],"plannedRemainder":"0.038592235","riskUsd":"74.961407765","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":48584.37208811376,"feesUsd":0.066,"remainder":0}}
> {"jsonrpc":"2.0","id":16,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USD","venues":["coinbase","kraken"],"side":"sell","targetBaseQty":0.0004,"maxVenueShare":0.7}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kraken","params":{"pair":"XBTUSD","type":"sell","ordertype":"limit","price":"48512","volume":"0.00028","timeinforce":"IOC"},"market":"XBTUSD","receivedAt":1798615423015,"baseQty":"0.00028","limitPrice":"48512","estimatedUsd":"13.58336","riskUsd":"13.58336"},{"venue":"coinbase","params":{"product_id":"BTC-USD","side":"SELL","order_configuration":{"sor_limit_ioc":{"base_size":"0.00012","limit_price":"48508.87"}}},"market":"BTC-USD","receivedAt":1798615423015,"baseQty":"0.00012","limitPrice":"48508.87","estimatedUsd":"5.8210644","riskUsd":"5.8210644"}],"plannedRemainder":"0","riskUsd":"19.4044244","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USD","side":"sell","effectiveVwap":48511.061,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":17,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"PURR/USDC","venues":["hyperliquid"],"side":"buy","targetNotionalUsd":15}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"hyperliquid","params":{"orders":[{"a":10000,"b":true,"p":"0.072107","s":"208","r":false,"t":{"limit":{"tif":"Ioc"}}}]},"market":"PURR/USDC","assetId":10000,"receivedAt":1798615423152,"baseQty":"208","limitPrice":"0.072107","estimatedUsd":"14.998256","riskUsd":"14.998256"}],"plannedRemainder":"0.001744","riskUsd":"14.998256","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"PURR/USDC","side":"buy","effectiveVwap":0.072107,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":18,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Server requires --live"}],"isError":true},"jsonrpc":"2.0","id":18}
> {"jsonrpc":"2.0","id":19,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"6f0e0f6b-c141-4eb7-a6df-39e7ac5a35a2","live":true}}}
< {"result":{"content":[{"type":"text","text":"Server requires --live"}],"isError":true},"jsonrpc":"2.0","id":19}
> {"jsonrpc":"2.0","id":20,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":-1,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool plan_split_orders: Too small: expected number to be >0 at targetNotionalUsd"}],"isError":true},"jsonrpc":"2.0","id":20}
> {"jsonrpc":"2.0","id":21,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["nope"]}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool fetch_multi_venue_books: Invalid option: expected one of \"gateio\"|\"kucoin\"|\"coinbase\"|\"hyperliquid\"|\"kraken\"|\"htx\"|\"binance\"|\"bybit\"|\"okx\"|\"bitget\" at venues[0]"}],"isError":true},"jsonrpc":"2.0","id":21}
> {"jsonrpc":"2.0","id":22,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"targetBaseQty":1}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool plan_split_orders: Specify exactly one target"}],"isError":true},"jsonrpc":"2.0","id":22}
> {"jsonrpc":"2.0","id":23,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"apiKey":"not-a-key"}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool execute_split_order: Unrecognized key: \"apiKey\""}],"isError":true},"jsonrpc":"2.0","id":23}
> {"jsonrpc":"2.0","id":24,"method":"tools/call","params":{"name":"nonexistent_tool","arguments":{}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Tool nonexistent_tool not found"}],"isError":true},"jsonrpc":"2.0","id":24}
{"shutdown":{"action":"stdin close","code":0,"signal":null,"stderr":""}}
```

## stdio:live-no-keys

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing GATEIO_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":2}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kucoin"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing KUCOIN_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":3}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["coinbase"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing COINBASE_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":4}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["hyperliquid"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing HYPERLIQUID_PRIVATE_KEY"}],"isError":true},"jsonrpc":"2.0","id":5}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kraken"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing KRAKEN_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":6}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["htx"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing HTX_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":7}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BINANCE_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":8}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bybit"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BYBIT_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":9}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["okx"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing OKX_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":10}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bitget"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BITGET_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":11}
{"shutdown":{"action":"stdin close","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee."}}
```

## http:default

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
tools (summary): [{"name":"fetch_multi_venue_books","required":["symbol"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"optimize_order_split","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"plan_split_orders","required":["symbol","side"],"annotations":{"readOnlyHint":true,"destructiveHint":false}},{"name":"execute_split_order","required":["symbol","side"],"annotations":{"readOnlyHint":false,"destructiveHint":true,"idempotentHint":false}},{"name":"cancel_owned_order","required":["receiptId"],"annotations":{"readOnlyHint":false,"destructiveHint":true}}]
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["gateio"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"gateio","symbol":"BTC/USDT","market":"BTC_USDT","receivedAt":1798615426856,"asks":[["48561.2","0.004298"]],"bids":[["48561.1","0.088486"]],"tick":"0.1","lot":"0.000001","minQty":"0.000001","minNotional":"3"}],"errors":{}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["kucoin"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"kucoin","symbol":"BTC/USDT","market":"BTC-USDT","receivedAt":1798615428444,"asks":[["48529.5","0.01704483"]],"bids":[["48529.4","0.0584782"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00001","minNotional":"0.1"}],"errors":{}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USD","venues":["coinbase"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"coinbase","symbol":"BTC/USD","market":"BTC-USD","receivedAt":1798615428684,"asks":[["48510.46","0.00150647"]],"bids":[["48510.45","0.13978966"]],"tick":"0.01","lot":"0.00000001","minQty":"0.00000001","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"PURR/USDC","venues":["hyperliquid"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"hyperliquid","symbol":"PURR/USDC","market":"PURR/USDC","receivedAt":1798615428743,"asks":[["0.072107","2882"]],"bids":[["0.072033","186"]],"tick":"0.00000001","lot":"1","minQty":"0","minNotional":"10","assetId":10000}],"errors":{}}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USD","venues":["kraken"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"kraken","symbol":"BTC/USD","market":"XBTUSD","receivedAt":1798615431449,"asks":[["48519.6","0.001"]],"bids":[["48519.5","0.292"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00006","minNotional":"0.5"}],"errors":{}}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["htx"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"htx","symbol":"BTC/USDT","market":"btcusdt","receivedAt":1798615431584,"asks":[["48534.17","0.056873"]],"bids":[["48534.16","0.157895"]],"tick":"0.01","lot":"0.000001","minQty":"0.00001","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["binance"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"binance","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615432489,"asks":[["48574.23","7.8827"]],"bids":[["48574.22","11.9711"]],"tick":"0.01","lot":"0.00001","minQty":"0.00001","minNotional":"5"}],"errors":{}}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["bybit"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"bybit","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615433460,"asks":[["48573.8","0.196804"]],"bids":[["48573.7","1.104906"]],"tick":"0.1","lot":"0.000001","minQty":"0.000001","minNotional":"5"}],"errors":{}}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["okx"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"okx","symbol":"BTC/USDT","market":"BTC-USDT","receivedAt":1798615434562,"asks":[["48572.5","0.14"]],"bids":[["48572.4","0.60438666"]],"tick":"0.1","lot":"0.00000001","minQty":"0.00001","minNotional":"0"}],"errors":{}}
> {"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["bitget"]}}}
< structuredContent excerpt (only the best bid and ask are shown): {"books":[{"venue":"bitget","symbol":"BTC/USDT","market":"BTCUSDT","receivedAt":1798615434798,"asks":[["48574.77","0.072123"]],"bids":[["48574.76","1.05354"]],"tick":"0.01","lot":"0.000001","minQty":"0","minNotional":"1"}],"errors":{}}
> {"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"optimize_order_split","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (selected fields): {"symbol":"BTC/USDT","side":"buy","baseQty":"0.001544870083894234616931057288761583606091298311","notionalUsd":75,"feesUsd":0.066,"effectiveVwap":48590.493649004595,"children":[{"venue":"kucoin","grossQuote":"45","limitPrice":"48531.3","baseQty":"0.000927236649337643953489809669223779292951146991","notionalUsd":45,"feesUsd":0.036,"feeBps":8,"vwap":48531.3,"effectiveVwap":48570.12504,"slippageBps":-4.428168921256859,"effectiveSlippageBps":3.568288543606136},{"venue":"okx","grossQuote":"30","limitPrice":"48572.5","baseQty":"0.00061763343455659066344124761953780431314015132","notionalUsd":30,"feesUsd":0.03,"feeBps":10,"vwap":48572.5,"effectiveVwap":48621.0725,"slippageBps":4.0574384999423305,"effectiveSlippageBps":14.061495938442274}],"remainder":0,"savingsBps":-4.193649694708104,"errors":{}}
> {"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.00092723","price":"48531.3","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615436585,"baseQty":"0.00092723","limitPrice":"48531.3","estimatedUsd":"44.999677299","riskUsd":"44.999677299"},{"venue":"okx","params":{"instId":"BTC-USDT","tdMode":"cash","side":"buy","ordType":"ioc","sz":"0.00061766","px":"48570.3"},"market":"BTC-USDT","receivedAt":1798615436585,"baseQty":"0.00061766","limitPrice":"48570.3","estimatedUsd":"29.999931498","riskUsd":"29.999931498"}],"plannedRemainder":"0.000391203","riskUsd":"74.999608797","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":48589.61374726531,"feesUsd":0.066,"remainder":0}}
> {"jsonrpc":"2.0","id":15,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.00092723","price":"48531.3","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615436996,"baseQty":"0.00092723","limitPrice":"48531.3","estimatedUsd":"44.999677299","riskUsd":"44.999677299"},{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.000617","price":"48569.5","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615436995,"baseQty":"0.000617","limitPrice":"48569.5","estimatedUsd":"29.9673815","riskUsd":"29.9673815"}],"plannedRemainder":"0.032941201","riskUsd":"74.967058799","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":48589.293771134784,"feesUsd":0.066,"remainder":0}}
> {"jsonrpc":"2.0","id":16,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USD","venues":["coinbase","kraken"],"side":"sell","targetBaseQty":0.0004,"maxVenueShare":0.7}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"kraken","params":{"pair":"XBTUSD","type":"sell","ordertype":"limit","price":"48524.3","volume":"0.00028","timeinforce":"IOC"},"market":"XBTUSD","receivedAt":1798615437407,"baseQty":"0.00028","limitPrice":"48524.3","estimatedUsd":"13.586804","riskUsd":"13.586804"},{"venue":"coinbase","params":{"product_id":"BTC-USD","side":"SELL","order_configuration":{"sor_limit_ioc":{"base_size":"0.00012","limit_price":"48515.95"}}},"market":"BTC-USD","receivedAt":1798615437407,"baseQty":"0.00012","limitPrice":"48515.95","estimatedUsd":"5.821914","riskUsd":"5.821914"}],"plannedRemainder":"0","riskUsd":"19.408718","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"BTC/USD","side":"sell","effectiveVwap":48521.795,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":17,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"PURR/USDC","venues":["hyperliquid"],"side":"buy","targetNotionalUsd":15}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":true,"errors":{},"orders":[{"venue":"hyperliquid","params":{"orders":[{"a":10000,"b":true,"p":"0.072107","s":"208","r":false,"t":{"limit":{"tif":"Ioc"}}}]},"market":"PURR/USDC","assetId":10000,"receivedAt":1798615437541,"baseQty":"208","limitPrice":"0.072107","estimatedUsd":"14.998256","riskUsd":"14.998256"}],"plannedRemainder":"0.001744","riskUsd":"14.998256","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"allocation":{"symbol":"PURR/USDC","side":"buy","effectiveVwap":0.072107,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":18,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Server requires --live"}],"isError":true},"jsonrpc":"2.0","id":18}
> {"jsonrpc":"2.0","id":19,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"15aa10ba-158b-4e1e-aa7c-2c4b99c24da1","live":true}}}
< {"result":{"content":[{"type":"text","text":"Server requires --live"}],"isError":true},"jsonrpc":"2.0","id":19}
> {"jsonrpc":"2.0","id":20,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":-1,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool plan_split_orders: Too small: expected number to be >0 at targetNotionalUsd"}],"isError":true},"jsonrpc":"2.0","id":20}
> {"jsonrpc":"2.0","id":21,"method":"tools/call","params":{"name":"fetch_multi_venue_books","arguments":{"symbol":"BTC/USDT","venues":["nope"]}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool fetch_multi_venue_books: Invalid option: expected one of \"gateio\"|\"kucoin\"|\"coinbase\"|\"hyperliquid\"|\"kraken\"|\"htx\"|\"binance\"|\"bybit\"|\"okx\"|\"bitget\" at venues[0]"}],"isError":true},"jsonrpc":"2.0","id":21}
> {"jsonrpc":"2.0","id":22,"method":"tools/call","params":{"name":"plan_split_orders","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"targetBaseQty":1}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool plan_split_orders: Specify exactly one target"}],"isError":true},"jsonrpc":"2.0","id":22}
> {"jsonrpc":"2.0","id":23,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetNotionalUsd":75,"feeBps":{"gateio":10,"kucoin":8,"binance":10,"okx":10},"maxVenueShare":0.6,"apiKey":"not-a-key"}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Input validation error: Invalid arguments for tool execute_split_order: Unrecognized key: \"apiKey\""}],"isError":true},"jsonrpc":"2.0","id":23}
> {"jsonrpc":"2.0","id":24,"method":"tools/call","params":{"name":"nonexistent_tool","arguments":{}}}
< {"result":{"content":[{"type":"text","text":"MCP error -32602: Tool nonexistent_tool not found"}],"isError":true},"jsonrpc":"2.0","id":24}
{"httpCheck":"bad Origin","headers":{"origin":"https://evil.example"},"status":403,"response":{"jsonrpc":"2.0","error":{"code":-32000,"message":"Forbidden Origin"},"id":null}}
{"httpCheck":"bad Host","headers":{"host":"evil.example"},"status":403,"response":{"jsonrpc":"2.0","error":{"code":-32000,"message":"Invalid Host: evil.example"},"id":null}}
{"httpCheck":"malformed JSON","status":400}
{"shutdown":{"action":"SIGTERM","code":0,"signal":null,"stderr":"Listening on http://127.0.0.1:35417/mcp"}}
```

## http:live-no-keys

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing GATEIO_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":2}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kucoin"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing KUCOIN_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":3}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["coinbase"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing COINBASE_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":4}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["hyperliquid"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing HYPERLIQUID_PRIVATE_KEY"}],"isError":true},"jsonrpc":"2.0","id":5}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kraken"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing KRAKEN_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":6}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["htx"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing HTX_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":7}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BINANCE_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":8}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bybit"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BYBIT_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":9}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["okx"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing OKX_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":10}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bitget"],"side":"buy","targetNotionalUsd":20,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Missing BITGET_API_KEY"}],"isError":true},"jsonrpc":"2.0","id":11}
{"httpCheck":"live HTTP without bearer","status":401}
{"shutdown":{"action":"SIGTERM","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.\nListening on http://127.0.0.1:34095/mcp"}}
```

## stdio:mocked-live

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.2","price":"100","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615441264,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"gateio","receiptId":"dc6933eb-51a4-42f1-aa52-cbcc321a48d9","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"gateio","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-Gate-Channel-Id":"gateapinode"}}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kucoin"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.2","price":"100","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615441294,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"kucoin","receiptId":"9f75a633-d29d-4f46-a7fe-1a47441567fd","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"kucoin","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"KC-API-PARTNER":"NODESDK"}}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["coinbase"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"coinbase","params":{"product_id":"BTC-USDT","side":"BUY","order_configuration":{"sor_limit_ioc":{"base_size":"0.2","limit_price":"100"}}},"market":"BTC-USDT","receivedAt":1798615441305,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"coinbase","receiptId":"df0aaad2-ba97-4412-8784-645b85f31953","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"coinbase","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"client_order_id":"cbnodeRFDKIsQTvHuo4t"}}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["hyperliquid"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"hyperliquid","params":{"orders":[{"a":10007,"b":true,"p":"100","s":"0.2","r":false,"t":{"limit":{"tif":"Ioc"}}}]},"market":"@7","assetId":10007,"receivedAt":1798615441318,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"hyperliquid","receiptId":"9f955a27-e16a-498e-8d9c-c73a2aa2846d","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"hyperliquid","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"builder":{"b":"0x72f1ad41b790228c4bc4c08eb1e007bf6e4448c2","f":100}},"referral":[{"code":"SIEBLY","signed":true}]}}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kraken"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"kraken","params":{"pair":"XBTUSDT","type":"buy","ordertype":"limit","price":"100","volume":"0.2","timeinforce":"IOC"},"market":"XBTUSDT","receivedAt":1798615441373,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"kraken","receiptId":"5ee5aa3a-b18a-430a-8895-3af50fe924c6","orderId":"MOCK-42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"kraken","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"broker":"AA56 N84G TOOP ELJQ"}}}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["htx"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"htx","params":{"account-id":"${HTX_ACCOUNT_ID}","symbol":"btcusdt","type":"buy-ioc","amount":"0.2","price":"100"},"market":"btcusdt","receivedAt":1798615441382,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"htx","receiptId":"e2ad8c6f-3da7-4f5c-9969-ca5be94f04c3","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"htx","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"channel_code":"AA8568bd0c"}}}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615441394,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"f9065961-b272-40e5-bc98-5ca8ac359b75","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"binance","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"newClientOrderId":"x-C5MUFJUJvDZWfc7RqFqNACgXqzBCas"}}}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bybit"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"bybit","params":{"category":"spot","symbol":"BTCUSDT","side":"Buy","orderType":"Limit","timeInForce":"IOC","qty":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615441406,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"bybit","receiptId":"57b7b47e-4414-40fb-aac0-8a2e06014aff","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"bybit","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-Referer":"bybitapinode"}}}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["okx"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"okx","params":{"instId":"BTC-USDT","tdMode":"cash","side":"buy","ordType":"ioc","sz":"0.2","px":"100"},"market":"BTC-USDT","receivedAt":1798615441415,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"okx","receiptId":"8c93f914-20cf-4a6f-9d34-6563f4037fe3","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"okx","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"tag":"159881cb7207BCDE"}}}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bitget"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"bitget","params":{"symbol":"BTCUSDT","side":"buy","orderType":"limit","force":"ioc","size":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615441422,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"bitget","receiptId":"90435e71-8053-4d09-b74c-3332727d0f57","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"bitget","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-CHANNEL-API-CODE":"hbnni"}}}
> {"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetNotionalUsd":101,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Parent exceeds order cap"}],"isError":true},"jsonrpc":"2.0","id":12}
> {"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetBaseQty":0.4,"maxVenueShare":0.25,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Too many children"}],"isError":true},"jsonrpc":"2.0","id":13}
{"shutdown":{"action":"stdin close","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee."}}
```

## stdio:mocked-hourly-cap

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.9,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.9","price":"100"},"market":"BTCUSDT","receivedAt":1798615441924,"baseQty":"0.9","limitPrice":"100","estimatedUsd":"90","riskUsd":"90"}],"plannedRemainder":"0","riskUsd":"90","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"93d5cb05-7915-413c-a64e-cc671e4790fe","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.9,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.9","price":"100"},"market":"BTCUSDT","receivedAt":1798615441956,"baseQty":"0.9","limitPrice":"100","estimatedUsd":"90","riskUsd":"90"}],"plannedRemainder":"0","riskUsd":"90","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"53fb03f8-5f0b-41aa-82c0-1c2b8fac7f6a","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.6,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.6","price":"100"},"market":"BTCUSDT","receivedAt":1798615441964,"baseQty":"0.6","limitPrice":"100","estimatedUsd":"60","riskUsd":"60"}],"plannedRemainder":"0","riskUsd":"60","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"4f23a3e3-b861-4ffd-aade-d5a04fcd3d18","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Risk cap exceeded"}],"isError":true},"jsonrpc":"2.0","id":5}
{"shutdown":{"action":"stdin close","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee."}}
```

## stdio:mocked-open-orders

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615442454,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"a21d4e33-ea62-44b9-90d3-5f0a0f12cc47","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615442482,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"737b0d4b-5f57-4813-8e95-129a7d439908","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615442490,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"47f3e386-8d36-4986-bd83-1bdbad371cd2","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Risk cap exceeded"}],"isError":true},"jsonrpc":"2.0","id":5}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"53b2cfcd-0d73-4836-9b94-e7e402d3e9e3","live":true}}}
< {"result":{"content":[{"type":"text","text":"No open owned order for this receipt"}],"isError":true},"jsonrpc":"2.0","id":6}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"a21d4e33-ea62-44b9-90d3-5f0a0f12cc47"}}}
< structuredContent: {"receiptId":"a21d4e33-ea62-44b9-90d3-5f0a0f12cc47","venue":"binance","orderId":"42","dryRun":true}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"a21d4e33-ea62-44b9-90d3-5f0a0f12cc47","live":true}}}
< structuredContent: {"receiptId":"a21d4e33-ea62-44b9-90d3-5f0a0f12cc47","venue":"binance","orderId":"42","dryRun":false,"verifiedClosed":true}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615442504,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"8ab9423f-fd6e-4567-a200-1b6870dd5b1f","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"shutdown":{"action":"stdin close","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee."}}
```

## http:mocked-live

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"gateio","params":{"currency_pair":"BTC_USDT","side":"buy","account":"spot","type":"limit","amount":"0.2","price":"100","time_in_force":"ioc"},"market":"BTC_USDT","receivedAt":1798615443004,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"gateio","receiptId":"bfdaa8d8-720a-4852-ab61-9239b6e0afa8","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"gateio","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-Gate-Channel-Id":"gateapinode"}}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kucoin"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"kucoin","params":{"symbol":"BTC-USDT","side":"buy","type":"limit","size":"0.2","price":"100","timeInForce":"IOC"},"market":"BTC-USDT","receivedAt":1798615443032,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"kucoin","receiptId":"d707a187-3b21-4021-a2c3-48cba602a6e5","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"kucoin","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"KC-API-PARTNER":"NODESDK"}}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["coinbase"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"coinbase","params":{"product_id":"BTC-USDT","side":"BUY","order_configuration":{"sor_limit_ioc":{"base_size":"0.2","limit_price":"100"}}},"market":"BTC-USDT","receivedAt":1798615443044,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"coinbase","receiptId":"dbfee8d0-6623-41a7-87ed-8afdbabd303b","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"coinbase","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"client_order_id":"cbnode3OxXEcEdKKE_oH"}}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["hyperliquid"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"hyperliquid","params":{"orders":[{"a":10007,"b":true,"p":"100","s":"0.2","r":false,"t":{"limit":{"tif":"Ioc"}}}]},"market":"@7","assetId":10007,"receivedAt":1798615443058,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"hyperliquid","receiptId":"12921ab3-20c4-459d-aabe-6ebf83400524","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"hyperliquid","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"builder":{"b":"0x72f1ad41b790228c4bc4c08eb1e007bf6e4448c2","f":100}},"referral":[{"code":"SIEBLY","signed":true}]}}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["kraken"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"kraken","params":{"pair":"XBTUSDT","type":"buy","ordertype":"limit","price":"100","volume":"0.2","timeinforce":"IOC"},"market":"XBTUSDT","receivedAt":1798615443110,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"kraken","receiptId":"e9b705b3-96c6-4ac3-a9f8-4b660aa7e361","orderId":"MOCK-42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"kraken","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"broker":"AA56 N84G TOOP ELJQ"}}}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["htx"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"htx","params":{"account-id":"${HTX_ACCOUNT_ID}","symbol":"btcusdt","type":"buy-ioc","amount":"0.2","price":"100"},"market":"btcusdt","receivedAt":1798615443121,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"htx","receiptId":"f756e00a-057e-4383-8276-a9333fad5724","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"htx","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"channel_code":"AA8568bd0c"}}}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615443132,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"01b284f3-a66e-41db-9164-7ecaf9d88137","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"binance","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"newClientOrderId":"x-C5MUFJUJ5p0K_hSFKZoZvRyhF5Vohp"}}}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bybit"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"bybit","params":{"category":"spot","symbol":"BTCUSDT","side":"Buy","orderType":"Limit","timeInForce":"IOC","qty":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615443150,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"bybit","receiptId":"74966599-1b7c-4eec-a413-35ebec41e802","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"bybit","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-Referer":"bybitapinode"}}}
> {"jsonrpc":"2.0","id":10,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["okx"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"okx","params":{"instId":"BTC-USDT","tdMode":"cash","side":"buy","ordType":"ioc","sz":"0.2","px":"100"},"market":"BTC-USDT","receivedAt":1798615443160,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"okx","receiptId":"d935be95-da95-4978-8df8-02bd85193ad1","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"okx","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"tag":"159881cb7207BCDE"}}}
> {"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["bitget"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"bitget","params":{"symbol":"BTCUSDT","side":"buy","orderType":"limit","force":"ioc","size":"0.2","price":"100"},"market":"BTCUSDT","receivedAt":1798615443169,"baseQty":"0.2","limitPrice":"100","estimatedUsd":"20","riskUsd":"20"}],"plannedRemainder":"0","riskUsd":"20","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"bitget","receiptId":"3c4f00d5-0fda-419b-8b9c-02dd82e06800","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"mockCapture":{"venue":"bitget","submittedOrders":1,"signedAttributionVerified":true,"attribution":{"X-CHANNEL-API-CODE":"hbnni"}}}
> {"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetNotionalUsd":101,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Parent exceeds order cap"}],"isError":true},"jsonrpc":"2.0","id":12}
> {"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["gateio","kucoin","binance","okx"],"side":"buy","targetBaseQty":0.4,"maxVenueShare":0.25,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Too many children"}],"isError":true},"jsonrpc":"2.0","id":13}
{"shutdown":{"action":"SIGTERM","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.\nListening on http://127.0.0.1:34339/mcp"}}
```

## http:mocked-hourly-cap

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.9,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.9","price":"100"},"market":"BTCUSDT","receivedAt":1798615443707,"baseQty":"0.9","limitPrice":"100","estimatedUsd":"90","riskUsd":"90"}],"plannedRemainder":"0","riskUsd":"90","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"706ccfd9-fc27-4b55-b616-689fa1dc34b8","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.9,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.9","price":"100"},"market":"BTCUSDT","receivedAt":1798615443737,"baseQty":"0.9","limitPrice":"100","estimatedUsd":"90","riskUsd":"90"}],"plannedRemainder":"0","riskUsd":"90","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"f2dd885b-d308-4f3b-a06c-fc048683a881","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.6,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.6","price":"100"},"market":"BTCUSDT","receivedAt":1798615443747,"baseQty":"0.6","limitPrice":"100","estimatedUsd":"60","riskUsd":"60"}],"plannedRemainder":"0","riskUsd":"60","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"07e5f0d1-af58-4ad4-b2c2-bacc1f21cb09","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.2,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Risk cap exceeded"}],"isError":true},"jsonrpc":"2.0","id":5}
{"shutdown":{"action":"SIGTERM","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.\nListening on http://127.0.0.1:33393/mcp"}}
```

## http:mocked-open-orders

```text
> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"raw-jsonrpc-check","version":"1.0.0"}}}
< {"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"multi-exchange-order-split-mcp","version":"0.1.0"}},"jsonrpc":"2.0","id":1}
> {"jsonrpc":"2.0","method":"notifications/initialized"}
> {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615444258,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"182089f9-6ca8-4a02-bb84-ad724a6880ca","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615444287,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"acd2dd0b-6fb6-49c5-a5b2-40a7b78279fd","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615444297,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"d50c2444-def5-4d5c-aee9-4b648877fea0","orderId":"42","state":"unverified"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
> {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< {"result":{"content":[{"type":"text","text":"Risk cap exceeded"}],"isError":true},"jsonrpc":"2.0","id":5}
> {"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"277cad9a-4545-4928-9490-efd8ab581b65","live":true}}}
< {"result":{"content":[{"type":"text","text":"No open owned order for this receipt"}],"isError":true},"jsonrpc":"2.0","id":6}
> {"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"182089f9-6ca8-4a02-bb84-ad724a6880ca"}}}
< structuredContent: {"receiptId":"182089f9-6ca8-4a02-bb84-ad724a6880ca","venue":"binance","orderId":"42","dryRun":true}
> {"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"cancel_owned_order","arguments":{"receiptId":"182089f9-6ca8-4a02-bb84-ad724a6880ca","live":true}}}
< structuredContent: {"receiptId":"182089f9-6ca8-4a02-bb84-ad724a6880ca","venue":"binance","orderId":"42","dryRun":false,"verifiedClosed":true}
> {"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"execute_split_order","arguments":{"symbol":"BTC/USDT","venues":["binance"],"side":"buy","targetBaseQty":0.1,"live":true}}}
< structuredContent excerpt (allocation reduced to selected fields): {"dryRun":false,"errors":{},"orders":[{"venue":"binance","params":{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","timeInForce":"IOC","quantity":"0.1","price":"100"},"market":"BTCUSDT","receivedAt":1798615444321,"baseQty":"0.1","limitPrice":"100","estimatedUsd":"10","riskUsd":"10"}],"plannedRemainder":"0","riskUsd":"10","limits":{"orderUsd":100,"hourUsd":250,"dayUsd":500,"open":3,"maxAgeMs":15000},"issues":[],"receipts":[{"venue":"binance","receiptId":"0d6c1bc6-b776-4a9b-a028-41cc463ce67f","orderId":"42","state":"closed"}],"allocation":{"symbol":"BTC/USDT","side":"buy","effectiveVwap":100,"feesUsd":0,"remainder":0}}
{"shutdown":{"action":"SIGTERM","code":0,"signal":null,"stderr":"LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.\nListening on http://127.0.0.1:35751/mcp"}}
```
