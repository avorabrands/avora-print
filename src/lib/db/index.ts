import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { createDb } from "./create";

type DB = NodePgDatabase<typeof schema>;

const g = globalThis as unknown as { __avoraDb?: DB };
const get = () => g.__avoraDb ?? (g.__avoraDb = createDb());

/**
 * Production: DATABASE_URL (PostgreSQL). Local development without DATABASE_URL:
 * an embedded PostgreSQL (PGlite) stored in ./.data/pglite — same SQL dialect.
 * Connected lazily on first query, so builds don't need database access.
 */
export const db: DB = new Proxy({} as DB, {
  get(_t, prop) {
    const real = get() as unknown as Record<string | symbol, unknown>;
    const v = real[prop];
    return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(real) : v;
  },
});
export { schema };
