import Big from "big.js";
import {
  orderSchema,
  pair,
  validate,
  type Book,
  type ParentOrder,
  type Venue,
} from "./domain.js";

const D = Big();
D.DP = 48;
D.RM = D.roundDown;
const zero = D(0);
const min = (a: Big, b: Big) => (a.lt(b) ? a : b);
interface Segment {
  venue: Venue;
  price: Big;
  size: Big;
  rate: Big;
}
interface Fill extends Segment {
  gross: Big;
  fee: Big;
}
const num = (n: Big) => Number(n.toFixed());
export function optimizeOrderSplit(
  input: ParentOrder,
  snapshots: readonly Book[],
) {
  const order = orderSchema.parse(input);
  const symbol = pair(order.symbol).symbol;
  const books = snapshots
    .filter((b) => !order.venues || order.venues.includes(b.venue))
    .map((b) => validate({ ...b }));
  if (
    new Set(books.map((b) => b.venue)).size !== books.length ||
    books.some((b) => b.symbol !== symbol)
  )
    throw new Error("Duplicate venue or mismatched pair");
  const sign = order.side === "buy" ? 1 : -1;
  const quote = order.targetNotionalUsd !== undefined;
  const target = D(order.targetNotionalUsd ?? order.targetBaseQty!);
  const segments: Segment[] = books.flatMap((b) =>
    (sign === 1 ? b.asks : b.bids).map(([p, q]) => ({
      venue: b.venue,
      price: D(p),
      size: D(q),
      rate: D(order.feeBps?.[b.venue] ?? 0).div(10000),
    })),
  );
  const mid = books.length
    ? D(Math.max(...books.map((b) => Number(b.bids[0]![0]))))
        .plus(Math.min(...books.map((b) => Number(b.asks[0]![0]))))
        .div(2)
    : zero;
  const slippage = (p: Big) =>
    num(
      p
        .minus(mid)
        .times(10000 * sign)
        .div(mid),
    );
  function walk(levels: Segment[], budget: Big, cap: Big, reference: Big) {
    const fills = new Map<Venue, Fill>();
    let remaining = budget,
      qty = zero,
      gross = zero,
      fees = zero;
    // With fixed quote, minimize signed (net cost - reference * quantity)
    // per quote dollar. With fixed quantity, rank directly by net price.
    const sorted = levels.map((l) => ({
      l,
      score: l.rate
        .plus(sign)
        .times(quote ? 1 : l.price)
        .minus(quote ? reference.times(sign).div(l.price) : 0),
    }));
    sorted.sort((a, b) => a.score.cmp(b.score));
    for (const { l } of sorted) {
      if (remaining.eq(0)) break;
      const prev = fills.get(l.venue);
      const used = prev ? (quote ? prev.gross : prev.size) : zero;
      const take = min(
        min(remaining, cap.minus(used)),
        quote ? l.size.times(l.price) : l.size,
      );
      if (take.lte(0)) continue;
      const base = quote ? take.div(l.price) : take;
      const cost = quote ? take : base.times(l.price);
      const fee = cost.times(l.rate);
      fills.set(l.venue, {
        ...l,
        size: base.plus(prev?.size ?? 0),
        gross: cost.plus(prev?.gross ?? 0),
        fee: fee.plus(prev?.fee ?? 0),
      });
      remaining = remaining.minus(take);
      qty = qty.plus(base);
      gross = gross.plus(cost);
      fees = fees.plus(fee);
    }
    const effective = qty.eq(0) ? zero : gross.plus(fees.times(sign)).div(qty);
    return { fills, remaining, qty, gross, fees, effective };
  }
  const cap = target.times(order.maxVenueShare ?? 1);
  let split = walk(segments, target, cap, mid);
  // Fractional programming for gross-quote targets. Re-rank until the
  // fee-adjusted VWAP reaches a fixed point.
  if (quote)
    for (let i = 0; i < 32; i++) {
      const next = walk(segments, target, cap, split.effective);
      if (next.effective.eq(split.effective)) break;
      split = next;
    }
  const metrics = (qty: Big, gross: Big, fees: Big) => {
    const raw = gross.div(qty),
      net = gross.plus(fees.times(sign)).div(qty);
    return {
      baseQty: qty.toFixed(),
      notionalUsd: num(gross),
      feesUsd: num(fees),
      feeBps: num(fees.times(10000).div(gross)),
      vwap: num(raw),
      effectiveVwap: num(net),
      slippageBps: slippage(raw),
      effectiveSlippageBps: slippage(net),
    };
  };
  const child = (f: Fill) => ({
    venue: f.venue,
    grossQuote: f.gross.toFixed(),
    limitPrice: f.price.toFixed(),
    ...metrics(f.size, f.gross, f.fee),
  });
  const children = Array.from(split.fills.values(), child);
  const filled = target.minus(split.remaining);
  const singles = books.flatMap((b) => {
    const r = walk(
      segments.filter((l) => l.venue === b.venue),
      filled,
      filled,
      mid,
    );
    const f = r.fills.get(b.venue);
    return f && r.remaining.eq(0) ? [child(f)] : [];
  });
  const bestSingle =
    singles.sort((a, b) => sign * (a.effectiveVwap - b.effectiveVwap))[0] ??
    null;
  const totals = split.qty.gt(0)
    ? metrics(split.qty, split.gross, split.fees)
    : {
        baseQty: "0",
        notionalUsd: 0,
        feesUsd: 0,
        feeBps: 0,
        vwap: null,
        effectiveVwap: null,
        slippageBps: null,
        effectiveSlippageBps: null,
      };
  return {
    symbol,
    side: order.side,
    referenceMid: books.length ? num(mid) : null,
    ...totals,
    children,
    remainder: num(split.remaining),
    remainderUnit: quote ? "USD" : "base",
    bestSingle,
    savingsBps: bestSingle
      ? num(
          D(bestSingle.effectiveVwap)
            .minus(split.effective)
            .times(sign * 10000)
            .div(bestSingle.effectiveVwap),
        )
      : null,
  };
}
