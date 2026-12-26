import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  readdirSync,
  lstatSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const tmp = mkdtempSync(join(tmpdir(), "order-package-"));
const name = "multi-exchange-order-split-mcp";
const run = (file, args, cwd = tmp) =>
  execFileSync(file, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
const forbidden = [
  /\/(workspace|home|Users|root|tmp|private|var\/folders|mnt)\/|\/workspace\b|[A-Z]:[\\/](Users|workspace)[\\/]/i,
  /-----BEGIN [^-]*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-|npm_|xox[baprs]-)[a-zA-Z0-9_-]{20,}|AKIA[A-Z0-9]{16}|Bearer\s+[A-Za-z0-9._-]{16,}/i,
  /(?:secret|password|passphrase|api[_-]?key|private[_-]?key|token)["']?\s*[:=]\s*["'][^"'\n]{6,}["']/i,
  /\b(?:0x)?[a-f0-9]{64}\b|:\/\/[^\s/]+:[^\s/]+@/i,
];
try {
  const packed = JSON.parse(
    run("npm", ["pack", "--json", "--pack-destination", tmp], process.cwd()),
  )[0];
  const archive = join(tmp, packed.filename);
  run("tar", ["-xzf", archive]);
  const root = join(tmp, "package");
  let count = 0;
  for (const file of readdirSync(root, { recursive: true })) {
    const path = join(root, file),
      stat = lstatSync(path);
    if (stat.isDirectory()) continue;
    assert.ok(
      stat.isFile() &&
        /^(dist\/[\w.-]+\.(?:js|d\.ts)|LICENSE|README\.md|package\.json)$/.test(
          file,
        ),
      "Unexpected packed file " + file,
    );
    const content = readFileSync(path, "utf8");
    for (const pattern of forbidden)
      assert.ok(
        !pattern.test(file + "\n" + content),
        "Possible credential or private path in " + file,
      );
    count++;
  }
  assert.equal(count, packed.files.length);
  for (const required of [
    "LICENSE",
    "README.md",
    "dist/index.js",
    "dist/index.d.ts",
    "dist/cli.js",
  ])
    assert.ok(packed.files.some((f) => f.path === required));
  console.log("Scanned " + count + " packed files");
  writeFileSync(
    join(tmp, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  );
  run("npm", [
    "install",
    "--no-audit",
    "--no-fund",
    "--ignore-scripts",
    archive,
    "@types/node@24",
  ]);
  const help = run(join(tmp, "node_modules", ".bin", name), ["--help"]);
  assert.match(help, /--stdio/);
  assert.match(help, /--http/);
  const consumer = `import {venues,createServer,fetchMultiVenueBooks,optimizeOrderSplit,planSplitOrders,executeSplitOrder,cancelOwnedOrder} from '${name}'
 if(venues.length!==10||[createServer,fetchMultiVenueBooks,planSplitOrders,executeSplitOrder,cancelOwnedOrder].some(f=>typeof f!=='function'))throw Error()
 if(optimizeOrderSplit({symbol:'BTC/USDT',side:'buy',targetBaseQty:1},[]).remainder!==1)throw Error()`;
  run(process.execPath, ["--input-type=module", "-e", consumer]);
  writeFileSync(
    join(tmp, "consumer.ts"),
    consumer +
      `
 import type {ParentOrder,PlannedOrder,Book} from '${name}'
 const order:ParentOrder={symbol:'BTCUSDT',side:'sell',targetNotionalUsd:25,venues:['binance']}
 async function preview() {
 const books:Book[]=(await fetchMultiVenueBooks({symbol:order.symbol})).books
 const price:number|null=optimizeOrderSplit(order,books).effectiveVwap
 const children:PlannedOrder[]=(await planSplitOrders(order)).orders
 for(const c of children)if(c.venue==='binance'){const quantity:string=c.params.quantity}
 return price
 }`,
  );
  execFileSync(
    resolve("node_modules/.bin/tsc"),
    [
      "--strict",
      "--noEmit",
      "--module",
      "NodeNext",
      "--target",
      "ES2023",
      "consumer.ts",
    ],
    { cwd: tmp, stdio: "inherit" },
  );
  console.log("Installed CLI, ESM and strict TypeScript consumer passed");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
