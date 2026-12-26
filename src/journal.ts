import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdirSync, openSync, closeSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import Big from "big.js";
import { limits, type PlannedOrder } from "./plan.js";
import type { Owned } from "./trading.js";

const scale = 1_000_000;
type Reservation = Pick<
  PlannedOrder,
  "venue" | "market" | "assetId" | "riskUsd" | "receivedAt"
> & { owner: string };
export class Journal {
  private db: DatabaseSync;
  constructor(
    path = process.env.SPLIT_JOURNAL ??
      join(homedir(), ".order-split", "orders.sqlite"),
  ) {
    if (!path || path === ":memory:")
      throw new Error("Persistent journal required");
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    closeSync(openSync(path, "a", 0o600));
    chmodSync(path, 0o600);
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA busy_timeout=5000;
 PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS orders(
 receiptId TEXT PRIMARY KEY, created INTEGER NOT NULL, micros INTEGER NOT NULL,
 owner TEXT NOT NULL, venue TEXT NOT NULL, market TEXT NOT NULL, assetId INTEGER,
 orderId TEXT, closed INTEGER NOT NULL DEFAULT 0
 ) STRICT;`);
  }
  close() {
    this.db.close();
  }
  reserve(batch: Reservation[]) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const now = Date.now(),
        midnight = new Date(now).setUTCHours(0, 0, 0, 0);
      const rows = batch.map((o) => ({
        ...o,
        receiptId: randomUUID(),
        micros: Number(Big(o.riskUsd).times(scale).round(0, Big.roundUp)),
      }));
      if (
        !rows.length ||
        rows.some(
          (r) =>
            !Number.isSafeInteger(r.micros) ||
            r.micros <= 0 ||
            r.receivedAt > now ||
            now - r.receivedAt > limits.maxAgeMs,
        )
      )
        throw new Error("Invalid or stale reservation");
      const total = rows.reduce((n, r) => n + r.micros, 0);
      const usage = this.db
        .prepare(
          `SELECT count(*) FILTER(WHERE closed=0) AS active,
 coalesce(sum(micros) FILTER(WHERE created>=?),0) AS hour,
 coalesce(sum(micros) FILTER(WHERE created>=?),0) AS day FROM orders`,
        )
        .get(now - 3600000, midnight)!;
      if (
        total > limits.orderUsd * scale ||
        Number(usage.hour) + total > limits.hourUsd * scale ||
        Number(usage.day) + total > limits.dayUsd * scale ||
        Number(usage.active) + rows.length > limits.open
      )
        throw new Error("Risk cap exceeded");
      const insert = this.db.prepare(
        "INSERT INTO orders(receiptId,created,micros,owner,venue,market,assetId) VALUES(?,?,?,?,?,?,?)",
      );
      for (const r of rows)
        insert.run(
          r.receiptId,
          now,
          r.micros,
          r.owner,
          r.venue,
          r.market,
          r.assetId ?? null,
        );
      this.db.exec("COMMIT");
      return rows.map((r) => r.receiptId);
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }
  record(receiptId: string, orderId: string) {
    const update = this.db
      .prepare(
        "UPDATE orders SET orderId=? WHERE receiptId=? AND orderId IS NULL",
      )
      .run(orderId, receiptId);
    if (update.changes !== 1) throw new Error("Cannot record order");
  }
  owned(receiptId: string) {
    const row = this.db
      .prepare(
        "SELECT venue,market,assetId,orderId,owner FROM orders WHERE receiptId=? AND closed=0 AND orderId IS NOT NULL",
      )
      .get(receiptId);
    if (!row) throw new Error("No open owned order for this receipt");
    return row as unknown as Owned & { owner: string };
  }
  markClosed(receiptId: string) {
    this.db
      .prepare(
        "UPDATE orders SET closed=1 WHERE receiptId=? AND orderId IS NOT NULL",
      )
      .run(receiptId);
  }
}
