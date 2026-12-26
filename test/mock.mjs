import http from "node:http";
import { once } from "node:events";
export async function mock(handler) {
  const calls = [];
  const server = http.createServer(async (req, res) => {
    let data = "";
    for await (const part of req) data += part;
    const url = new URL(req.url, "http://localhost");
    const call = {
      host: req.headers["x-original-host"],
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      method: req.method,
      headers: req.headers,
      body: data.startsWith("{")
        ? JSON.parse(data)
        : Object.fromEntries(new URLSearchParams(data)),
    };
    calls.push(call);
    const response = handler(call);
    if (!response) res.statusCode = 404;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(response ?? {}));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  process.env.MOCK_PORT = String(server.address().port);
  return { calls, close: () => server.close() };
}
const asks = [
    ["100", "1"],
    ["102", "2"],
  ],
  bids = [["99", "2"]];
const depth = { asks, bids },
  symbol = "BTCUSDT",
  dash = "BTC-USDT";
const rows = (a) =>
  a.map(([price, size]) => ({ price, size, px: price, sz: size }));
export function publicData({ path, body }) {
  switch (path) {
    case "/api/v4/spot/currency_pairs/BTC_USDT":
      return {
        id: "BTC_USDT",
        trade_status: "tradable",
        precision: 2,
        amount_precision: 3,
        min_quote_amount: "1",
      };
    case "/api/v4/spot/order_book":
      return depth;
    case "/api/v2/symbols/BTC-USDT":
      return {
        code: "200000",
        data: {
          symbol: dash,
          enableTrading: true,
          priceIncrement: "0.01",
          baseIncrement: "0.001",
          minFunds: "1",
        },
      };
    case "/api/v1/market/orderbook/level2_100":
      return { code: "200000", data: depth };
    case "/api/v3/brokerage/market/products/BTC-USDT":
      return {
        product_id: dash,
        product_type: "SPOT",
        quote_increment: "0.01",
        base_increment: "0.001",
        quote_min_size: "1",
      };
    case "/api/v3/brokerage/market/product_book":
      return {
        pricebook: { product_id: dash, asks: rows(asks), bids: rows(bids) },
      };
    case "/info":
      if (body.type === "allPerpMetas") return [{ universe: [] }];
      if (body.type === "perpDexs") return [];
      if (body.type === "spotMeta")
        return {
          tokens: [
            { name: "BTC", index: 9, szDecimals: 3 },
            { name: "USDT", index: 0, szDecimals: 6 },
          ],
          universe: [{ name: "@7", index: 7, tokens: [9, 0] }],
        };
      if (body.type === "l2Book" && body.coin === "@7")
        return { coin: "@7", levels: [rows(bids), rows(asks)] };
      break;
    case "/0/public/AssetPairs":
      return {
        error: [],
        result: {
          XBTUSDT: {
            altname: "XBTUSDT",
            status: "online",
            lot_decimals: 3,
            pair_decimals: 2,
            ordermin: "0.001",
          },
        },
      };
    case "/0/public/Depth":
      return { error: [], result: { XBTUSDT: depth } };
    case "/v1/settings/common/market-symbols":
      return {
        status: "ok",
        data: [{ symbol: "btcusdt", state: "online", ap: 3, pp: 2, minov: 1 }],
      };
    case "/market/depth":
      return {
        status: "ok",
        tick: {
          asks: asks.map((a) => a.map(Number)),
          bids: bids.map((a) => a.map(Number)),
        },
      };
    case "/api/v3/exchangeInfo":
      return {
        symbols: [
          {
            symbol,
            status: "TRADING",
            isSpotTradingAllowed: true,
            filters: [
              { filterType: "LOT_SIZE", stepSize: "0.001", minQty: "0.001" },
              { filterType: "PRICE_FILTER", tickSize: "0.01" },
              { filterType: "NOTIONAL", minNotional: "1" },
            ],
          },
        ],
      };
    case "/api/v3/depth":
      return depth;
    case "/v5/market/instruments-info":
      return {
        retCode: 0,
        result: {
          list: [
            {
              symbol,
              status: "Trading",
              lotSizeFilter: { basePrecision: "0.001", minOrderAmt: "1" },
              priceFilter: { tickSize: "0.01" },
            },
          ],
        },
      };
    case "/v5/market/orderbook":
      return { retCode: 0, result: { a: asks, b: bids, s: symbol } };
    case "/api/v5/public/instruments":
      return {
        code: "0",
        msg: "",
        data: [
          {
            instId: dash,
            state: "live",
            tickSz: "0.01",
            lotSz: "0.001",
            minSz: "0.001",
          },
        ],
      };
    case "/api/v5/market/books":
      return { code: "0", msg: "", data: [depth] };
    case "/api/v2/spot/public/symbols":
      return {
        code: "00000",
        data: [
          {
            symbol,
            status: "online",
            quantityPrecision: "3",
            pricePrecision: "2",
            minTradeUSDT: "1",
          },
        ],
      };
    case "/api/v2/spot/market/orderbook":
      return { code: "00000", data: depth };
  }
}
