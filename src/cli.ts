#!/usr/bin/env node
import type express from "express";
import { parseArgs } from "node:util";
import { once } from "node:events";
import { timingSafeEqual } from "node:crypto";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { createServer } from "./server.js";

const help = `multi-exchange-order-split-mcp 0.1.0
Usage: multi-exchange-order-split-mcp [--stdio | --http [--port 3000]] [--live]
Default is stdio and dry-run only. HTTP listens on 127.0.0.1 at /mcp.
Live HTTP requires MCP_BEARER_TOKEN. Live trades also require live: true and venue credentials.`;
function signals(close: () => void) {
  process.once("SIGINT", close);
  process.once("SIGTERM", close);
}
async function start() {
  const { values } = parseArgs({
    options: {
      stdio: { type: "boolean" },
      http: { type: "boolean" },
      port: { type: "string" },
      live: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(help);
    return;
  }
  const { http, stdio, live = false } = values,
    port = Number(values.port ?? 3000);
  if (
    (http && stdio) ||
    (!http && values.port !== undefined) ||
    !/^\d+$/.test(values.port ?? "3000") ||
    !Number.isInteger(port) ||
    port < 0 ||
    port > 65535
  )
    throw new Error("Invalid options");
  if (live)
    console.error(
      "LIVE trading enabled. @siebly/hyperliquid-api sets referral code SIEBLY and can approve a 0.1% builder fee.",
    );
  if (!http) {
    const server = createServer({ live });
    await server.connect(new StdioServerTransport());
    const close = () => {
      void server.close();
    };
    process.stdin.once("end", close);
    signals(close);
    return;
  }
  const token = process.env.MCP_BEARER_TOKEN;
  if (live && !token?.trim()) throw new Error("MCP_BEARER_TOKEN required");
  const host = "127.0.0.1";
  const app = createMcpExpressApp({ host });
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (origin !== undefined) {
      const localPort = req.socket.localPort;
      const allowed = [
        "http://127.0.0.1:" + localPort,
        "http://localhost:" + localPort,
      ];
      if (!allowed.includes(origin)) {
        res.status(403).json({
          jsonrpc: "2.0",
          error: { code: -32000, message: "Forbidden Origin" },
          id: null,
        });
        return;
      }
    }
    next();
  });
  app.all("/mcp", (req, res, next) => {
    if (token) {
      const expected = Buffer.from("Bearer " + token);
      const actual = Buffer.from(req.get("Authorization") ?? "");
      if (
        actual.length !== expected.length ||
        !timingSafeEqual(actual, expected)
      ) {
        res.set("WWW-Authenticate", "Bearer").sendStatus(401);
        return;
      }
    }
    if (req.method !== "POST") {
      res.set("Allow", "POST").sendStatus(405);
      return;
    }
    next();
  });
  app.post("/mcp", async (req, res) => {
    const server = createServer({ live });
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    res.once("close", () => {
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch {
      if (!res.headersSent) res.sendStatus(500);
    }
  });
  app.use(
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const status =
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number" &&
        error.status >= 400 &&
        error.status < 500
          ? error.status
          : 500;
      if (!res.headersSent)
        res.status(status).json({
          jsonrpc: "2.0",
          error: {
            code: status === 400 ? -32700 : -32600,
            message:
              status === 500 ? "Internal server error" : "Invalid request",
          },
          id: null,
        });
    },
  );
  const listener = app.listen(port, host);
  await once(listener, "listening");
  const address = listener.address();
  if (address && typeof address !== "string")
    console.error(`Listening on http://${host}:${address.port}/mcp`);
  signals(() => listener.close());
}
start().catch((error) => {
  const msg =
    error instanceof Error && error.message === "MCP_BEARER_TOKEN required"
      ? error.message
      : "Cannot start server. Check options and port availability.";
  console.error(msg);
  process.exitCode = 1;
});
