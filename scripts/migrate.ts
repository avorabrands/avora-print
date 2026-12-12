import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { createDb } from "../src/lib/db/create";

async function main() {
  const db = createDb();
  const opts = { migrationsFolder: "./drizzle" };
  if (process.env.DATABASE_URL) await migratePg(db, opts);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  else await migratePglite(db as any, opts);
  console.log("Migrations applied.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
