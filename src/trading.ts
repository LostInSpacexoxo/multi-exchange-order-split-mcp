import { createHash } from "node:crypto";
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
import { network } from "./books.js";
import type { Venue } from "./domain.js";
import type { PlannedOrder } from "./plan.js";

export function credentials(venue: Venue) {
  function required(field: string) {
    const name = venue.toUpperCase() + "_" + field;
    const value = process.env[name];
    if (!value?.trim()) throw new Error("Missing " + name);
    return value;
  }
  const keys =
    venue === "hyperliquid"
      ? { privateKey: required("PRIVATE_KEY") }
      : {
          apiKey: required("API_KEY"),
          apiSecret: required("API_SECRET"),
          apiPass: ["okx", "bitget", "kucoin"].includes(venue)
            ? required("PASSPHRASE")
            : undefined,
          account: venue === "htx" ? required("ACCOUNT_ID") : undefined,
        };
  const owner = createHash("sha256")
    .update(JSON.stringify([venue, keys]))
    .digest("hex");
  const { apiKey, apiSecret, apiPass, account, privateKey } = keys;
  const common = { apiKey, apiSecret };
  return {
    owner,
    account,
    gateio: () => new Gate(common, network),
    kucoin: () => new Kucoin({ ...common, apiPassphrase: apiPass }, network),
    coinbase: () => new Coinbase(common, network),
    hyperliquid: () => new Hyperliquid({ privateKey }, network),
    kraken: () => new Kraken(common, network),
    htx: () => new Htx(common, network),
    binance: () =>
      new Binance({ api_key: apiKey, api_secret: apiSecret }, network),
    bybit: () => new Bybit({ key: apiKey, secret: apiSecret }, network),
    okx: () => new Okx({ ...common, apiPass }, network),
    bitget: () => new Bitget({ ...common, apiPass }, network),
  };
}
type Auth = ReturnType<typeof credentials>;
function id(v: unknown) {
  if (typeof v === "number" && Number.isSafeInteger(v) && v > 0)
    return String(v);
  if (typeof v === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(v)) return v;
  throw new Error("Missing or invalid order identifier");
}
function numericId(value: unknown) {
  const original = id(value);
  const number = Number(original);
  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    String(number) !== original
  )
    throw new Error("Invalid numeric order ID");
  return number;
}
export async function submit(o: PlannedOrder, c: Auth): Promise<string> {
  switch (o.venue) {
    case "gateio":
      return id((await c.gateio().submitSpotOrder(o.params)).id);
    case "kucoin": {
      const r = await c.kucoin().submitHFOrder(o.params);
      return id(r.code === "200000" && r.data.orderId);
    }
    case "coinbase": {
      const r = await c.coinbase().submitOrder(o.params);
      return id(r.success && r.success_response?.order_id);
    }
    case "hyperliquid": {
      const r = await c.hyperliquid().submitOrder(o.params);
      const s = r.status === "ok" ? r.response.data.statuses[0] : undefined;
      return String(
        numericId(
          s &&
            ("filled" in s
              ? s.filled.oid
              : "resting" in s
                ? s.resting.oid
                : null),
        ),
      );
    }
    case "kraken": {
      const r = await c.kraken().submitOrder(o.params);
      const ref = id(!r.error.length && r.result.txid?.[0]);
      if (!ref.includes("-")) throw new Error("Expected Kraken transaction ID");
      return ref;
    }
    case "htx": {
      const r = await c
        .htx()
        .submitOrder({ ...o.params, "account-id": c.account! });
      return id(r.status === "ok" && r.data);
    }
    case "binance":
      return String(
        numericId((await c.binance().submitNewOrder(o.params)).orderId),
      );
    case "bybit": {
      const r = await c.bybit().submitOrder(o.params);
      return id(r.retCode === 0 && r.result.orderId);
    }
    case "okx": {
      const [r] = await c.okx().submitOrder(o.params);
      return id(r?.sCode === "0" && r.ordId);
    }
    case "bitget": {
      const r = await c.bitget().spotSubmitOrder(o.params);
      return id(r.code === "00000" && r.data.orderId);
    }
  }
}
export interface Owned {
  venue: Venue;
  market: string;
  assetId?: number;
  orderId: string;
}
export async function cancel(
  { venue, market: symbol, assetId, orderId }: Owned,
  c: Auth,
): Promise<unknown> {
  switch (venue) {
    case "gateio":
      return c
        .gateio()
        .cancelSpotOrder({ order_id: orderId, currency_pair: symbol });
    case "kucoin":
      return c.kucoin().cancelHFOrder({ orderId, symbol });
    case "coinbase":
      return c.coinbase().cancelOrders({ order_ids: [orderId] });
    case "hyperliquid":
      return c
        .hyperliquid()
        .cancelOrders({ cancels: [{ a: assetId!, o: numericId(orderId) }] });
    case "kraken":
      return c.kraken().cancelOrder({ txid: orderId });
    case "htx":
      return c.htx().cancelOrderById({ orderId, symbol });
    case "binance":
      return c.binance().cancelOrder({ symbol, orderId: numericId(orderId) });
    case "bybit":
      return c.bybit().cancelOrder({ category: "spot", symbol, orderId });
    case "okx":
      return c.okx().cancelOrder({ instId: symbol, ordId: orderId });
    case "bitget":
      return c.bitget().spotCancelOrder({ symbol, orderId });
  }
}
export async function closed(
  { venue, market: symbol, orderId }: Owned,
  c: Auth,
): Promise<boolean> {
  switch (venue) {
    case "gateio": {
      const r = await c
        .gateio()
        .getSpotOrder({ order_id: orderId, currency_pair: symbol });
      return (
        r.id === orderId && ["closed", "cancelled"].includes(r.status ?? "")
      );
    }
    case "kucoin": {
      const { data: r } = await c
        .kucoin()
        .getHFOrderDetailsByOrderId({ orderId, symbol });
      return r.id === orderId && r.active === false;
    }
    case "coinbase": {
      const { order: r } = await c.coinbase().getOrder({ order_id: orderId });
      return (
        r.order_id === orderId &&
        ["FILLED", "CANCELLED", "EXPIRED", "FAILED"].includes(r.status)
      );
    }
    case "hyperliquid": {
      const r = await c.hyperliquid().getOrderStatus({ oid: orderId });
      return (
        r.status === "order" &&
        String(r.order.order.oid) === orderId &&
        ["filled", "canceled", "rejected", "iocCancelRejected"].includes(
          r.order.status,
        )
      );
    }
    case "kraken": {
      const r = await c.kraken().getOrders({ txid: orderId });
      return (
        !r.error.length &&
        ["closed", "canceled", "expired"].includes(
          r.result[orderId]?.status ?? "",
        )
      );
    }
    case "htx": {
      const r = await c.htx().getOrder({ orderId });
      return (
        r.status === "ok" &&
        String(r.data.id) === orderId &&
        ["filled", "canceled", "partial-canceled"].includes(r.data.state)
      );
    }
    case "binance": {
      const r = await c
        .binance()
        .getOrder({ symbol, orderId: numericId(orderId) });
      return (
        String(r.orderId) === orderId &&
        [
          "FILLED",
          "CANCELED",
          "EXPIRED",
          "REJECTED",
          "EXPIRED_IN_MATCH",
        ].includes(r.status)
      );
    }
    case "bybit": {
      const r = await c
        .bybit()
        .getHistoricOrders({ category: "spot", symbol, orderId });
      return (
        r.retCode === 0 &&
        r.result.list.some(
          (o) =>
            o.orderId === orderId &&
            [
              "Filled",
              "Cancelled",
              "Rejected",
              "PartiallyFilledCanceled",
              "Deactivated",
            ].includes(o.orderStatus),
        )
      );
    }
    case "okx": {
      const [r] = await c
        .okx()
        .getOrderDetails({ instId: symbol, ordId: orderId });
      return (
        r?.ordId === orderId &&
        ["filled", "canceled", "mmp_canceled"].includes(r.state)
      );
    }
    case "bitget": {
      const r = await c.bitget().getSpotOrder({ orderId });
      return (
        r.code === "00000" &&
        r.data.some(
          (o) =>
            o.orderId === orderId && ["filled", "cancelled"].includes(o.status),
        )
      );
    }
  }
}
