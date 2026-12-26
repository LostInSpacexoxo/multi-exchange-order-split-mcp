import Big from "big.js";
import { fetchMultiVenueBooks } from "./books.js";
import { orderSchema, type Book, type ParentOrder } from "./domain.js";
import { optimizeOrderSplit } from "./optimizer.js";

export const limits = Object.freeze({
  orderUsd: 100,
  hourUsd: 250,
  dayUsd: 500,
  open: 3,
  maxAgeMs: 15000,
});
function payload(
  { venue, market: symbol, assetId }: Book,
  side: ParentOrder["side"],
  size: string,
  price: string,
) {
  const buy = side === "buy",
    upper = buy ? ("BUY" as const) : ("SELL" as const);
  switch (venue) {
    case "gateio":
      return {
        venue,
        params: {
          currency_pair: symbol,
          side,
          account: "spot",
          type: "limit",
          amount: size,
          price,
          time_in_force: "ioc",
        },
      } as const;
    case "kucoin":
      return {
        venue,
        params: {
          symbol,
          side,
          type: "limit",
          size,
          price,
          timeInForce: "IOC",
        },
      } as const;
    case "coinbase":
      return {
        venue,
        params: {
          product_id: symbol,
          side: upper,
          order_configuration: {
            sor_limit_ioc: { base_size: size, limit_price: price },
          },
        },
      } as const;
    case "hyperliquid":
      return {
        venue,
        params: {
          orders: [
            {
              a: assetId!,
              b: buy,
              p: price,
              s: size,
              r: false,
              t: { limit: { tif: "Ioc" as const } },
            },
          ],
        },
      };
    case "kraken":
      return {
        venue,
        params: {
          pair: symbol,
          type: side,
          ordertype: "limit",
          price,
          volume: size,
          timeinforce: "IOC",
        },
      } as const;
    case "htx":
      return {
        venue,
        params: {
          "account-id": "${HTX_ACCOUNT_ID}",
          symbol,
          type: `${side}-ioc`,
          amount: size,
          price,
        },
      } as const;
    case "binance":
      return {
        venue,
        params: {
          symbol,
          side: upper,
          type: "LIMIT",
          timeInForce: "IOC",
          quantity: size,
          price,
        },
      } as const;
    case "bybit":
      return {
        venue,
        params: {
          category: "spot",
          symbol,
          side: buy ? "Buy" : "Sell",
          orderType: "Limit",
          timeInForce: "IOC",
          qty: size,
          price,
        },
      } as const;
    case "okx":
      return {
        venue,
        params: {
          instId: symbol,
          tdMode: "cash",
          side,
          ordType: "ioc",
          sz: size,
          px: price,
        },
      } as const;
    case "bitget":
      return {
        venue,
        params: { symbol, side, orderType: "limit", force: "ioc", size, price },
      } as const;
  }
}
export async function optimizeFromVenues(input: ParentOrder) {
  const order = orderSchema.parse(input);
  const { books, errors } = await fetchMultiVenueBooks({
    symbol: order.symbol,
    venues: order.venues,
  });
  return { books, errors, allocation: optimizeOrderSplit(order, books) };
}
// A single IOC can fill entirely at the last price. For each possible
// limit take the smaller of visible lots and lots affordable at that price.
function affordableBuy(book: Book, budget: Big) {
  let depth = Big(0),
    best = Big(0);
  for (const [price, size] of book.asks) {
    depth = depth.plus(size);
    const lotCost = Big(price).times(book.lot);
    const maxQty = budget
      .minus(budget.mod(lotCost))
      .div(lotCost)
      .times(book.lot);
    const visible = depth.minus(depth.mod(book.lot));
    const candidate = visible.lt(maxQty) ? visible : maxQty;
    if (candidate.gt(best)) best = candidate;
    if (visible.gte(maxQty)) break;
  }
  return best;
}
export type PlannedOrder = ReturnType<typeof payload> & {
  market: string;
  assetId?: number;
  receivedAt: number;
  baseQty: string;
  limitPrice: string;
  estimatedUsd: string;
  riskUsd: string;
};
export type SplitPlan = {
  dryRun: true;
  allocation: ReturnType<typeof optimizeOrderSplit>;
  errors: Awaited<ReturnType<typeof fetchMultiVenueBooks>>["errors"];
  orders: PlannedOrder[];
  plannedRemainder: string;
  riskUsd: string;
  limits: typeof limits;
  issues: string[];
};
export async function planSplitOrders(input: ParentOrder): Promise<SplitPlan> {
  const order = orderSchema.parse(input);
  const { books, errors, allocation } = await optimizeFromVenues(order);
  const issues: string[] = [];
  let total = Big(0),
    remainder = Big(order.targetBaseQty ?? order.targetNotionalUsd!);
  const orders = allocation.children.flatMap((child) => {
    const b = books.find((b) => b.venue === child.venue)!;
    const amount = Big(child.baseQty);
    const qty =
      order.targetNotionalUsd && order.side === "buy"
        ? affordableBuy(b, Big(child.grossQuote))
        : amount.minus(amount.mod(b.lot));
    let left = qty,
      gross = Big(0),
      limit = Big(0);
    for (const [price, size] of order.side === "buy" ? b.asks : b.bids) {
      if (left.eq(0)) break;
      const take = left.lt(size) ? left : Big(size);
      gross = gross.plus(take.times(price));
      left = left.minus(take);
      limit = Big(price);
    }
    if (qty.eq(0) || qty.lt(b.minQty) || qty.times(limit).lt(b.minNotional)) {
      issues.push(b.venue + " below venue minimum");
      return [];
    }
    if (
      !limit.mod(b.tick).eq(0) ||
      (b.venue === "hyperliquid" && !limit.mod(1).eq(0) && limit.c.length > 5)
    ) {
      issues.push(b.venue + " invalid tick or precision");
      return [];
    }
    const risk = qty.times(order.side === "buy" ? limit : b.bids[0]![0]);
    total = total.plus(risk);
    remainder = remainder.minus(order.targetBaseQty ? qty : gross);
    return [
      {
        ...payload(b, order.side, qty.toFixed(), limit.toFixed()),
        market: b.market,
        assetId: b.assetId,
        receivedAt: b.receivedAt,
        baseQty: qty.toFixed(),
        limitPrice: limit.toFixed(),
        estimatedUsd: gross.toFixed(),
        riskUsd: risk.toFixed(),
      },
    ];
  });
  if (!orders.length) issues.push("No executable orders");
  if (orders.length > limits.open) issues.push("Too many children");
  if (
    total.gt(limits.orderUsd) ||
    (order.targetNotionalUsd ?? 0) > limits.orderUsd
  )
    issues.push("Parent exceeds order cap");
  if (orders.some((o) => Date.now() - o.receivedAt > limits.maxAgeMs))
    issues.push("Stale snapshot");
  return {
    dryRun: true,
    errors,
    allocation,
    orders,
    plannedRemainder: remainder.toFixed(),
    riskUsd: total.toFixed(),
    limits,
    issues,
  };
}
