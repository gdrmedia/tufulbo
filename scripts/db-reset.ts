import { rmSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execSync } from "node:child_process";

const path = process.env.DB_PATH || "./data/tufulbo.db";
mkdirSync(dirname(path), { recursive: true });
for (const f of [path, `${path}-wal`, `${path}-shm`]) rmSync(f, { force: true });
const env = { ...process.env, DB_PATH: path };
execSync("npx drizzle-kit push --force", { stdio: "inherit", env });
execSync("npx tsx src/db/seed/index.ts", { stdio: "inherit", env });
