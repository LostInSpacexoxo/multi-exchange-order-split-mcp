import { spawn } from "node:child_process";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
export async function session(
  mode,
  run,
  { env = {}, preload = [], live = false } = {},
) {
  const client = new Client({ name: "split-check", version: "0.1.0" });
  const args = [...preload, cli, ...(live ? ["--live"] : [])];
  let child, exit, endpoint;
  try {
    let transport;
    if (mode === "stdio") {
      transport = new StdioClientTransport({
        command: process.execPath,
        args,
        env,
      });
    } else {
      child = spawn(process.execPath, [...args, "--http", "--port", "0"], {
        env,
        stdio: ["ignore", "ignore", "pipe"],
      });
      exit = once(child, "exit");
      endpoint = await new Promise((resolve, reject) => {
        const alarm = setTimeout(
          () => reject(new Error("HTTP startup timeout")),
          15000,
        );
        let log = "";
        child.stderr.on("data", (data) => {
          log += data;
          const url = log.match(/http:\/\/127\.0\.0\.1:\d+\/mcp/)?.[0];
          if (url) {
            clearTimeout(alarm);
            resolve(url);
          }
        });
        child.once("exit", () => {
          clearTimeout(alarm);
          reject(new Error("HTTP server exited"));
        });
      });
      transport = new StreamableHTTPClientTransport(
        new URL(endpoint),
        env.MCP_BEARER_TOKEN
          ? {
              requestInit: {
                headers: { Authorization: "Bearer " + env.MCP_BEARER_TOKEN },
              },
            }
          : {},
      );
    }
    // connect performs the initialize / initialized handshake.
    await client.connect(transport);
    const { tools } = await client.listTools();
    await run(client, tools, endpoint);
  } finally {
    await client.close();
    if (child) {
      child.kill("SIGTERM");
      const timer = setTimeout(() => child.kill("SIGKILL"), 5000);
      const [code] = await exit;
      clearTimeout(timer);
      if (code !== 0) throw new Error("HTTP shutdown failed");
    }
  }
}
