import {
  cancelSchema,
  executeSchema,
  type ParentOrder,
  type Venue,
} from "./domain.js";
import { Journal } from "./journal.js";
import { planSplitOrders, type SplitPlan } from "./plan.js";
import { cancel, closed, credentials, submit } from "./trading.js";

export interface ServerOptions {
  live?: boolean;
}
export type Receipt = { venue: Venue; receiptId: string } & (
  | { state: "unknown" }
  | { state: "unrecorded" | "closed" | "unverified"; orderId: string }
);
export type ExecutionResult =
  | SplitPlan
  | (Omit<SplitPlan, "dryRun"> & {
      dryRun: false;
      receipts: Receipt[];
    });
function requireLive(settings: ServerOptions) {
  if (settings.live !== true) throw new Error("Server requires --live");
}
export async function executeSplitOrder(
  input: ParentOrder & { live?: boolean },
  settings: ServerOptions = {},
): Promise<ExecutionResult> {
  const { live, ...order } = executeSchema.parse(input);
  if (live) requireLive(settings);
  const plan = await planSplitOrders(order);
  if (!live) return plan;
  if (plan.issues.length) throw new Error(plan.issues.join(", "));
  const clients = plan.orders.map((o) => credentials(o.venue));
  const journal = new Journal();
  try {
    const ids = journal.reserve(
      plan.orders.map((o, i) => ({ ...o, owner: clients[i]!.owner })),
    );
    const receipts = await Promise.all(
      plan.orders.map(async (o, i) => {
        const receiptId = ids[i]!,
          client = clients[i]!;
        const receipt = { venue: o.venue, receiptId };
        // Never retry ambiguous sends. Keep every unresolved reservation active.
        let orderId: string;
        try {
          orderId = await submit(structuredClone(o), client);
        } catch {
          return { ...receipt, state: "unknown" as const };
        }
        try {
          journal.record(receiptId, orderId);
        } catch {
          return { ...receipt, orderId, state: "unrecorded" as const };
        }
        // A failed journal write on one venue must not close the database
        // while siblings are still submitting or recording receipts.
        const verified = await confirmClosure(
          journal,
          receiptId,
          { ...o, orderId },
          client,
        );
        return {
          ...receipt,
          orderId,
          state: verified ? ("closed" as const) : ("unverified" as const),
        };
      }),
    );
    return { ...plan, dryRun: false as const, receipts };
  } finally {
    journal.close();
  }
}

async function confirmClosure(
  journal: Journal,
  receiptId: string,
  ...args: Parameters<typeof closed>
) {
  try {
    if (!(await closed(...args))) return false;
    journal.markClosed(receiptId);
    return true;
  } catch {
    return false;
  }
}

export async function cancelOwnedOrder(
  input: { receiptId: string; live?: boolean },
  settings: ServerOptions = {},
) {
  const { receiptId, live } = cancelSchema.parse(input);
  if (live) requireLive(settings);
  const journal = new Journal();
  try {
    const row = journal.owned(receiptId);
    const client = credentials(row.venue);
    if (row.owner !== client.owner)
      throw new Error("Credentials do not match receipt");
    const result = { receiptId, venue: row.venue, orderId: row.orderId };
    if (!live) return { ...result, dryRun: true as const };
    // Cancellation can race with an IOC fill. Only a terminal read releases a slot.
    await cancel(row, client).catch(() => undefined);
    const verified = await confirmClosure(journal, receiptId, row, client);
    return { ...result, dryRun: false as const, verifiedClosed: verified };
  } finally {
    journal.close();
  }
}
