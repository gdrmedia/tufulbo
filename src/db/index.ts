import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as schema from "./schema";

const dbPath = process.env.DB_PATH || "./data/tufulbo.db";

const globalForDb = globalThis as unknown as { __tufulboSqlite?: Database.Database };

function open() {
  mkdirSync(dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  return sqlite;
}

const sqlite = globalForDb.__tufulboSqlite ?? open();
if (process.env.NODE_ENV !== "production") globalForDb.__tufulboSqlite = sqlite;

export const db = drizzle(sqlite, { schema });
export type DB = typeof db;
export { schema };
