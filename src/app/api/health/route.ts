import { NextResponse } from "next/server";
import { Client } from "pg";

export const dynamic = "force-dynamic";

// Reports which settings the server can see and whether the database answers.
// Only yes/no flags, the database host and port, and an error category are returned —
// never secret values, user names or passwords.

const has = (k: string) => Boolean(process.env[k]?.trim());

function classify(e: unknown): { category: string; code?: string; hint: string } {
  const err = e as { code?: string; message?: string };
  const code = err.code;
  const msg = (err.message ?? "").toLowerCase();
  if (code === "ENOTFOUND" || code === "EAI_AGAIN")
    return { category: "host_not_found", code, hint: "The database host name can't be resolved. Use Supabase's Transaction pooler string (…pooler.supabase.com:6543), not the direct db.… host." };
  if (code === "ECONNREFUSED" || code === "EHOSTUNREACH" || code === "ENETUNREACH")
    return { category: "unreachable", code, hint: "The database host refused or can't be reached. Check the host and port." };
  if (code === "28P01" || msg.includes("password authentication failed"))
    return { category: "wrong_password", code, hint: "The user name or password in DATABASE_URL is wrong." };
  if (msg.includes("tenant/user") || msg.includes("tenant or user not found"))
    return { category: "unknown_user", code, hint: "The pooler doesn't recognise the user. It must look like avora_app.<project-ref>." };
  if (msg.includes("timeout") || msg.includes("timed out"))
    return { category: "timeout", code, hint: "The database didn't answer in time. Check the host and port." };
  if (msg.includes("ssl") || msg.includes("certificate"))
    return { category: "ssl", code, hint: "SSL problem. Set DATABASE_SSL=true." };
  if (code === "42P01")
    return { category: "tables_missing", code, hint: "Connected, but the tables don't exist. Run npm run setup against this database." };
  return { category: "other", code, hint: "See the Vercel function logs for the full error." };
}

export async function GET() {
  const env = {
    DATABASE_URL: has("DATABASE_URL"),
    DATABASE_SSL: process.env.DATABASE_SSL === "true",
    SESSION_SECRET: has("SESSION_SECRET"),
    NEXT_PUBLIC_SITE_URL: has("NEXT_PUBLIC_SITE_URL"),
    RAZORPAY: has("RAZORPAY_KEY_ID") && has("RAZORPAY_KEY_SECRET"),
    SMTP: has("SMTP_HOST"),
    STORAGE_DRIVER: process.env.STORAGE_DRIVER || (has("BLOB_READ_WRITE_TOKEN") || has("BLOB_STORE_ID") ? "blob" : "local"),
  };

  let database: Record<string, unknown>;
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    database = { ok: false, category: "missing", hint: "DATABASE_URL isn't set for this deployment. Add it in Vercel (Production) and redeploy." };
  } else {
    let url: URL | null = null;
    try {
      url = new URL(raw);
    } catch {
      database = {
        ok: false,
        category: "unparseable",
        hint: raw.startsWith("DATABASE_URL=") || /^["']/.test(raw)
          ? "The value includes the variable name or quotes. Paste only the postgresql://… part."
          : "DATABASE_URL isn't a valid URL. If the password has @ # / : characters, change it.",
      };
    }
    if (url) {
      const where = { host: url.hostname, port: url.port || "5432" };
      const client = new Client({
        connectionString: raw,
        ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
        connectionTimeoutMillis: 8000,
        query_timeout: 8000,
      });
      const started = Date.now();
      try {
        await client.connect();
        const r = await client.query<{ n: number }>("select count(*)::int as n from settings");
        database = { ok: true, ...where, settingsRows: r.rows[0]?.n ?? 0, ms: Date.now() - started };
      } catch (e) {
        database = { ok: false, ...where, ...classify(e) };
      } finally {
        await client.end().catch(() => {});
      }
    }
  }

  const ok = Boolean((database! as { ok?: boolean }).ok) && env.SESSION_SECRET;
  return NextResponse.json(
    { ok, nodeEnv: process.env.NODE_ENV, region: process.env.VERCEL_REGION ?? null, env, database: database! },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
