import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  booksSchema,
  cancelSchema,
  executeSchema,
  orderSchema,
} from "./domain.js";
import { fetchMultiVenueBooks } from "./books.js";
import { optimizeFromVenues, planSplitOrders } from "./plan.js";
import {
  cancelOwnedOrder,
  executeSplitOrder,
  type ServerOptions,
} from "./execute.js";

function output(result: Record<string, unknown>) {
  return {
    structuredContent: result,
    content: [{ type: "text" as const, text: JSON.stringify(result) }],
  };
}
export function createServer({ live = false }: ServerOptions = {}) {
  const server = new McpServer({
    name: "multi-exchange-order-split-mcp",
    version: "0.1.0",
  });
  const target =
    "Provide exactly one targetBaseQty or targetNotionalUsd and a spot symbol such as BTC/USDT. maxVenueShare is a fraction.";
  server.registerTool(
    "fetch_multi_venue_books",
    {
      description:
        "Read keyless L2 spot books and increments for a symbol and optional venues.",
      inputSchema: booksSchema,
      annotations: { readOnlyHint: true, destructiveHint: false },
    },
    async (input) => output(await fetchMultiVenueBooks(input)),
  );
  server.registerTool(
    "optimize_order_split",
    {
      description:
        "Compare marginal depth after taker fees against the best single venue. " +
        target,
      inputSchema: orderSchema,
      annotations: { readOnlyHint: true, destructiveHint: false },
    },
    async (input) => {
      const { allocation, errors } = await optimizeFromVenues(input);
      return output({ ...allocation, errors });
    },
  );
  server.registerTool(
    "plan_split_orders",
    {
      description:
        "Preview rounded IOC payloads and static risk checks. " + target,
      inputSchema: orderSchema,
      annotations: { readOnlyHint: true, destructiveHint: false },
    },
    async (input) => output(await planSplitOrders(input)),
  );
  server.registerTool(
    "execute_split_order",
    {
      description:
        "Dry run unless live is explicitly true. Live submits real IOC orders. Hyperliquid sets referral code SIEBLY and can approve a 0.1% builder fee. " +
        target,
      inputSchema: executeSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      },
    },
    async (input) => output(await executeSplitOrder(input, { live })),
  );
  server.registerTool(
    "cancel_owned_order",
    {
      description:
        "Preview cancellation by local receiptId. Set live true to cancel and check closure.",
      inputSchema: cancelSchema,
      annotations: { readOnlyHint: false, destructiveHint: true },
    },
    async (input) => output(await cancelOwnedOrder(input, { live })),
  );
  return server;
}
