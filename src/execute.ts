import { cancelSchema, executeSchema, type ParentOrder } from "./domain.js";
import { Journal } from "./journal.js";
import { planSplitOrders } from "./plan.js";
import { cancel, closed, credentials, submit } from "./trading.js";

export interface ServerOptions {
  live?: boolean;
}
function requireLive(settings: ServerOptions) {
  if (settings.live !== true) throw new Error("Server requires --live");
}
export async function executeSplitOrder(
  input: ParentOrder & { live?: boolean },
  settings: ServerOptions = {},
) {
  const { live, ...order } = executeSchema.parse(input);
  if (live) requireLive(settings);
  const plan = await planSplitOrders(order);
  if (!live) return { ...plan, dryRun: true as const };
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
        const verified = await closed({ ...o, orderId }, client).catch(
          () => false,
        );
        if (verified) journal.markClosed(receiptId);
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
    const verified = await closed(row, client).catch(() => false);
    if (verified) journal.markClosed(receiptId);
    return { ...result, dryRun: false as const, verifiedClosed: verified };
  } finally {
    journal.close();
  }
}
