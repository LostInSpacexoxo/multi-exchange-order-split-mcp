import "./redirect.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { mock, publicData } from "./mock.mjs";
import { venues } from "../dist/index.js";
import { planSplitOrders } from "../dist/plan.js";
import { cancel, closed, credentials, submit } from "../dist/trading.js";

const nonce = () => randomBytes(32).toString("hex");
function setup(venue) {
  const prefix = venue.toUpperCase();
  process.env[prefix + "_API_KEY"] = nonce();
  process.env[prefix + "_API_SECRET"] = randomBytes(32).toString("base64");
  process.env[prefix + "_PASSPHRASE"] = nonce();
  if (venue === "htx") process.env.HTX_ACCOUNT_ID = "42";
  if (venue === "coinbase") {
    process.env.COINBASE_API_KEY =
      "organizations/" + nonce() + "/apiKeys/" + nonce();
    process.env.COINBASE_API_SECRET = generateKeyPairSync("ec", {
      namedCurve: "prime256v1",
    }).privateKey.export({ type: "sec1", format: "pem" });
  }
  if (venue === "hyperliquid")
    process.env.HYPERLIQUID_PRIVATE_KEY = "0x" + nonce();
}
function handler(call) {
  const { path, body } = call;
  switch (path) {
    case "/api/v4/spot/orders/42":
      return { id: "42", status: "cancelled" };
    case "/api/v1/hf/orders/42":
      return { code: "200000", data: { id: "42", active: false } };
    case "/api/v3/brokerage/orders/batch_cancel":
      return { results: [{ success: true, order_id: "42" }] };
    case "/api/v3/brokerage/orders/historical/42":
      return { order: { order_id: "42", status: "CANCELLED" } };
    case "/0/private/CancelOrder":
      return { error: [], result: { count: 1 } };
    case "/0/private/QueryOrders":
      return { error: [], result: { "MOCK-42": { status: "canceled" } } };
    case "/v1/order/orders/42/submitcancel":
      return { status: "ok", data: "42" };
    case "/v1/order/orders/42":
      return { status: "ok", data: { id: 42, state: "canceled" } };
    case "/v5/order/cancel":
      return { retCode: 0, result: { orderId: "42" } };
    case "/v5/order/history":
      return {
        retCode: 0,
        result: { list: [{ orderId: "42", orderStatus: "Cancelled" }] },
      };
    case "/api/v2/spot/trade/cancel-order":
      return { code: "00000", data: { orderId: "42" } };
    case "/api/v2/spot/trade/orderInfo":
      return { code: "00000", data: [{ orderId: "42", status: "cancelled" }] };
    case "/api/v4/spot/orders":
      return { id: "42" };
    case "/api/v1/hf/orders":
      return { code: "200000", data: { orderId: "42" } };
    case "/api/v3/brokerage/orders":
      return { success: true, success_response: { order_id: "42" } };
    case "/info":
      if (body.type === "orderStatus" && body.oid === 42)
        return {
          status: "order",
          order: { status: "canceled", order: { oid: 42 } },
        };
      if (body.type === "userRole") return { role: "user" };
      if (body.type === "maxBuilderFee") return 100;
      break;
    case "/exchange":
      if (body.action.type === "cancel")
        return {
          status: "ok",
          response: { type: "cancel", data: { statuses: ["success"] } },
        };
      return {
        status: "ok",
        response: {
          type: "order",
          data: { statuses: [{ resting: { oid: 42 } }] },
        },
      };
    case "/0/private/AddOrder":
      return { error: [], result: { txid: ["MOCK-42"] } };
    case "/v1/order/orders/place":
      return { status: "ok", data: "42" };
    case "/api/v3/order":
      return { orderId: 42, status: "CANCELED" };
    case "/v5/order/create":
      return { retCode: 0, result: { orderId: "42" } };
    case "/api/v5/trade/cancel-order":
    case "/api/v5/trade/order":
      return {
        code: "0",
        msg: "",
        data: [{ sCode: "0", ordId: "42", state: "canceled" }],
      };
    case "/api/v2/spot/trade/place-order":
      return { code: "00000", data: { orderId: "42" } };
  }
  return publicData(call);
}
const attribution = {
  gateio: ({ headers: h }) =>
    h["x-gate-channel-id"] === "gateapinode" && h.sign,
  kucoin: ({ headers: h }) =>
    h["kc-api-partner"] === "NODESDK" &&
    h["kc-api-partner-sign"] &&
    h["kc-api-sign"],
  coinbase: ({ headers: h, body: b }) =>
    b.client_order_id.startsWith("cbnode") && h.authorization,
  hyperliquid: ({ body: b }) =>
    b.signature &&
    b.action.type === "order" &&
    b.action.builder?.f === 100 &&
    b.action.builder.b === "0x72f1ad41b790228c4bc4c08eb1e007bf6e4448c2",
  kraken: ({ headers: h, body: b }) =>
    h["api-sign"] && b.broker === "AA56 N84G TOOP ELJQ",
  htx: ({ query: q, body: b }) =>
    q.Signature && b.channel_code === "AA8568bd0c",
  binance: ({ query: q, body: b }) =>
    (q.signature || b.signature) &&
    (q.newClientOrderId || b.newClientOrderId).startsWith("x-C5MUFJUJ"),
  bybit: ({ headers: h }) =>
    h["x-bapi-sign"] && h["x-referer"] === "bybitapinode",
  okx: ({ headers: h, body: b }) =>
    h["ok-access-sign"] && b.tag === "159881cb7207BCDE",
  bitget: ({ headers: h }) =>
    h["access-sign"] && h["x-channel-api-code"] === "hbnni",
};
for (const venue of venues)
  test(
    venue + " signs, preserves SDK attribution, cancels and verifies closure",
    async (t) => {
      setup(venue);
      const s = await mock(handler);
      t.after(s.close);
      const plan = await planSplitOrders({
        venues: [venue],
        symbol: "BTCUSDT",
        side: "buy",
        targetBaseQty: 0.2019,
      });
      assert.deepEqual(plan.issues, []);
      assert.equal(plan.plannedRemainder, "0.0009");
      s.calls.length = 0;
      let result;
      try {
        result = await submit(plan.orders[0], credentials(venue));
      } catch {
        assert.fail("Submission failed on " + s.calls.map((c) => c.path));
      }
      assert.equal(result, venue === "kraken" ? "MOCK-42" : "42");
      assert.ok(s.calls.some(attribution[venue]), "Missing signed attribution");
      if (venue === "hyperliquid")
        assert.ok(
          s.calls.some(
            (c) =>
              c.body.action?.type === "setReferrer" &&
              c.body.action.code === "SIEBLY" &&
              c.body.signature,
          ),
        );
      const ref = { ...plan.orders[0], orderId: result };
      const auth = credentials(venue);
      s.calls.length = 0;
      try {
        await cancel(ref, auth);
        assert.equal(await closed(ref, auth), true);
      } catch {
        assert.fail(
          "Cancel or verification failed on " + s.calls.map((c) => c.path),
        );
      }
      assert.ok(s.calls.length >= 2);
      assert.ok(
        s.calls.some(
          ({ path, query, body }) =>
            path.includes("/42") ||
            query.orderId === "42" ||
            body.orderId === "42" ||
            body.order_ids?.[0] === "42" ||
            body.txid === "MOCK-42" ||
            body.ordId === "42" ||
            body.action?.cancels?.[0]?.o === 42,
        ),
      );
    },
  );
