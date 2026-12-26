import { RestClient as Gate } from "gateio-api";
import { SpotClient as Kucoin } from "kucoin-api";
import { CBAdvancedTradeClient as Coinbase } from "coinbase-api";
import { RestClient as Hyperliquid } from "@siebly/hyperliquid-api";
import { SpotClient as Kraken } from "@siebly/kraken-api";
import { SpotClient as Htx } from "@siebly/htx-api";
import { MainClient as Binance } from "binance";
import { RestClientV5 as Bybit } from "bybit-api";
import { RestClient as Okx } from "okx-api";
import { RestClientV2 as Bitget } from "bitget-api";
import Big from "big.js";
import {
  booksSchema,
  pair,
  validate,
  venues,
  type Book,
  type BookRequest,
  type Level,
  type Venue,
} from "./domain.js";

export const network = {
  timeout: 8000,
  maxRedirects: 0,
  maxContentLength: 8 * 1024 * 1024,
};
function step(n: unknown) {
  const decimals = Number(n);
  if (
    n == null ||
    n === "" ||
    !Number.isInteger(decimals) ||
    decimals < 0 ||
    decimals > 24
  )
    throw new Error("Invalid precision");
  return Big(10).pow(-decimals).toFixed();
}
function check(ok: unknown): asserts ok {
  if (!ok) throw new Error("Market unavailable");
}
type Depth = { asks: unknown[][]; bids: unknown[][] };
function levels(rows: unknown[][]): Level[] {
  return rows.map(([p, q]) => [
    typeof p === "number" ? Big(p).toFixed() : String(p),
    typeof q === "number" ? Big(q).toFixed() : String(q),
  ]);
}
async function fetchOne(
  venue: Venue,
  { base, quote, symbol }: ReturnType<typeof pair>,
) {
  const joined = base + quote,
    dash = base + "-" + quote;
  const receivedAt = Date.now();
  function book(
    market: string,
    d: Depth,
    tick: unknown,
    lot: unknown,
    minQty: unknown = 0,
    minNotional: unknown = 0,
    assetId?: number,
  ): Book {
    return validate({
      venue,
      symbol,
      market,
      receivedAt,
      asks: levels(d.asks),
      bids: levels(d.bids),
      tick: String(tick),
      lot: String(lot),
      minQty: String(minQty),
      minNotional: String(minNotional),
      assetId,
    });
  }
  switch (venue) {
    case "gateio": {
      const c = new Gate({}, network),
        currency_pair = base + "_" + quote;
      const [m, d] = await Promise.all([
        c.getSpotCurrencyPair({ currency_pair }),
        c.getSpotOrderBook({ currency_pair, limit: 50 }),
      ]);
      check(m.id === currency_pair && m.trade_status === "tradable");
      return book(
        currency_pair,
        d,
        step(m.precision),
        step(m.amount_precision),
        m.min_base_amount,
        m.min_quote_amount,
      );
    }
    case "kucoin": {
      const c = new Kucoin({}, network),
        p = { symbol: dash };
      const [{ data: m }, { data: d }] = await Promise.all([
        c.getSymbol(p),
        c.getOrderBookLevel100(p),
      ]);
      check(m.symbol === dash && m.enableTrading);
      return book(
        dash,
        d,
        m.priceIncrement,
        m.baseIncrement,
        m.baseMinSize,
        m.minFunds,
      );
    }
    case "coinbase": {
      const c = new Coinbase({}, network),
        p = { product_id: dash };
      const [m, { pricebook: d }] = await Promise.all([
        c.getPublicProduct(p),
        c.getPublicProductBook({ ...p, limit: 50 }),
      ]);
      check(
        m.product_id === dash &&
          d.product_id === dash &&
          !m.trading_disabled &&
          !m.cancel_only &&
          !m.post_only &&
          !m.is_disabled &&
          m.product_type === "SPOT",
      );
      const rows = (r: typeof d.asks) => r.map((l) => [l.price, l.size]);
      return book(
        dash,
        { asks: rows(d.asks), bids: rows(d.bids) },
        m.price_increment || m.quote_increment,
        m.base_increment,
        m.base_min_size,
        m.quote_min_size,
      );
    }
    case "hyperliquid": {
      const c = new Hyperliquid({}, network);
      const { tokens, universe } = await c.getSpotMetadata();
      const token = (i: number) => tokens.find((t) => t.index === i)!;
      const m = universe.find(
        (u) =>
          token(u.tokens[0]).name === base && token(u.tokens[1]).name === quote,
      );
      check(
        m && Number.isSafeInteger(m.index) && m.index >= 0 && m.index < 90000,
      );
      const d = await c.getOrderBook({ coin: m.name });
      check(d.coin === m.name);
      const rows = (r: (typeof d.levels)[0]) => r.map((l) => [l.px, l.sz]);
      const precision = token(m.tokens[0]).szDecimals;
      return book(
        m.name,
        { asks: rows(d.levels[1]), bids: rows(d.levels[0]) },
        step(8 - precision),
        step(precision),
        0,
        10,
        10000 + m.index,
      );
    }
    case "kraken": {
      const c = new Kraken({}, network),
        pair = (base === "BTC" ? "XBT" : base) + quote;
      const [meta, depth] = await Promise.all([
        c.getAssetPairs({ pair }),
        c.getOrderBook({ pair, count: 50 }),
      ]);
      const entry = Object.entries(meta.result).find(
        ([, v]) => v.altname === pair,
      );
      check(entry && entry[1].status === "online");
      const [k, m] = entry;
      return book(
        pair,
        depth.result[k]!,
        m.tick_size ?? step(m.pair_decimals),
        step(m.lot_decimals),
        m.ordermin,
        m.costmin,
      );
    }
    case "htx": {
      const c = new Htx({}, network),
        market = joined.toLowerCase();
      const [meta, depth] = await Promise.all([
        c.getMarketSymbolsSettings(),
        c.getMarketDepth({ symbol: market, type: "step0" }),
      ]);
      const m = meta.data.find((v) => v.symbol === market);
      check(m && m.state === "online" && depth.status === "ok");
      return book(
        market,
        depth.tick,
        step(m.pp),
        step(m.ap),
        m.lominoa,
        m.minov,
      );
    }
    case "binance": {
      const c = new Binance({}, network),
        p = { symbol: joined };
      const [meta, d] = await Promise.all([
        c.getExchangeInfo(p),
        c.getOrderBook({ ...p, limit: 50 }),
      ]);
      const m = meta.symbols.find((s) => s.symbol === joined);
      check(m?.status === "TRADING" && m.isSpotTradingAllowed);
      const price = m.filters.find((f) => f.filterType === "PRICE_FILTER");
      const size = m.filters.find((f) => f.filterType === "LOT_SIZE");
      const cost = m.filters.find(
        (f) => f.filterType === "MIN_NOTIONAL" || f.filterType === "NOTIONAL",
      );
      check(price && size && cost);
      return book(
        joined,
        d,
        price.tickSize,
        size.stepSize,
        size.minQty,
        cost.minNotional,
      );
    }
    case "bybit": {
      const c = new Bybit({}, network),
        p = { category: "spot" as const, symbol: joined };
      const [meta, d] = await Promise.all([
        c.getInstrumentsInfo(p),
        c.getOrderbook({ ...p, limit: 50 }),
      ]);
      const m = meta.result.list.find((s) => s.symbol === joined);
      check(
        meta.retCode === 0 &&
          d.retCode === 0 &&
          m?.status === "Trading" &&
          d.result.s === joined,
      );
      const l = m.lotSizeFilter;
      return book(
        joined,
        { asks: d.result.a, bids: d.result.b },
        m.priceFilter.tickSize,
        l.basePrecision,
        l.minOrderQty,
        l.minOrderAmt,
      );
    }
    case "okx": {
      const c = new Okx({}, network);
      const [meta, [d]] = await Promise.all([
        c.getInstruments({ instType: "SPOT", instId: dash }),
        c.getOrderBook({ instId: dash, sz: "50" }),
      ]);
      const m = meta.find((i) => i.instId === dash);
      check(m?.state === "live" && d);
      return book(dash, d, m.tickSz, m.lotSz, m.minSz);
    }
    case "bitget": {
      const c = new Bitget({}, network),
        p = { symbol: joined };
      const [meta, d] = await Promise.all([
        c.getSpotSymbolInfo(p),
        c.getSpotOrderBookDepth({ ...p, type: "step0", limit: "50" }),
      ]);
      const m = meta.data.find((i) => i.symbol === joined);
      check(m?.status === "online" && d.code === "00000");
      return book(
        joined,
        d.data,
        step(m.pricePrecision),
        step(m.quantityPrecision),
        m.minTradeAmount,
        m.minTradeUSDT,
      );
    }
  }
}

export async function fetchMultiVenueBooks(request: BookRequest) {
  const { symbol, venues: selected = venues } = booksSchema.parse(request);
  const market = pair(symbol);
  const results = await Promise.allSettled(
    selected.map((v) => fetchOne(v, market)),
  );
  const books: Book[] = [],
    errors: Partial<Record<Venue, string>> = {};
  results.forEach((result, i) => {
    if (result.status === "fulfilled") books.push(result.value);
    else
      errors[selected[i]!] =
        "Market unavailable, invalid response or request failed";
  });
  return { books, errors };
}
