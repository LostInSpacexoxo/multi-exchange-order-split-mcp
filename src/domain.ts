import Big from "big.js";
import { z } from "zod";

export const venues = [
  "gateio",
  "kucoin",
  "coinbase",
  "hyperliquid",
  "kraken",
  "htx",
  "binance",
  "bybit",
  "okx",
  "bitget",
] as const;
const venueSchema = z.enum(venues);
export type Venue = (typeof venues)[number];
export const booksSchema = z.strictObject({
  symbol: z
    .string()
    .max(32)
    .regex(/^[a-z0-9]{1,20}[-_/]?(?:usdt|usdc|usd)$/i),
  venues: z
    .array(venueSchema)
    .min(1)
    .max(10)
    .refine((v) => new Set(v).size === v.length, "Duplicate venue")
    .optional(),
});
export function pair(symbol: string) {
  const [, base, quote] = /^([A-Z0-9]+)[-_/]?(USDT|USDC|USD)$/.exec(
    symbol.toUpperCase(),
  )!;
  if (base === quote) throw new Error("Invalid pair");
  return { base: base!, quote: quote!, symbol: base + "/" + quote };
}
const size = z.number().positive().max(1e12).optional();
const parentSchema = booksSchema.extend({
  side: z.enum(["buy", "sell"]),
  targetNotionalUsd: size,
  targetBaseQty: size,
  feeBps: z.partialRecord(venueSchema, z.number().min(0).max(1000)).optional(),
  maxVenueShare: z.number().positive().max(1).optional(),
});
const oneSize = (p: z.infer<typeof parentSchema>) =>
  (p.targetBaseQty === undefined) !== (p.targetNotionalUsd === undefined);
export const orderSchema = parentSchema.refine(
  oneSize,
  "Specify exactly one target",
);
export const executeSchema = parentSchema
  .extend({ live: z.boolean().optional() })
  .refine(oneSize, "Specify exactly one target");
export const cancelSchema = z.strictObject({
  receiptId: z.uuid(),
  live: z.boolean().optional(),
});
export type BookRequest = z.infer<typeof booksSchema>;
export type ParentOrder = z.infer<typeof orderSchema>;
export type Level = [price: string, quantity: string];
export interface Book {
  venue: Venue;
  symbol: string;
  market: string;
  assetId?: number;
  tick: string;
  lot: string;
  minQty: string;
  minNotional: string;
  receivedAt: number;
  asks: Level[];
  bids: Level[];
}
export function decimal(value: unknown, allowZero = false) {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^\d{1,24}(\.\d{1,24})?$/.test(String(value))
  )
    throw new Error("Invalid decimal");
  const n = Big(value);
  if (!allowZero && n.eq(0)) throw new Error("Expected positive value");
  return n.toFixed();
}
export function validate(book: Book): Book {
  for (const k of ["lot", "tick"] as const) book[k] = decimal(book[k]);
  for (const k of ["minQty", "minNotional"] as const)
    book[k] = decimal(book[k], true);
  for (const side of ["bids", "asks"] as const) {
    book[side] = book[side]
      .map(([p, q]): Level => [decimal(p), decimal(q)])
      .sort((a, b) => Big(a[0]).cmp(b[0]) * (side === "asks" ? 1 : -1));
  }
  if (
    !book.bids.length ||
    !book.asks.length ||
    Big(book.bids[0]![0]).gte(book.asks[0]![0])
  )
    throw new Error("Empty or crossed book");
  return book;
}
