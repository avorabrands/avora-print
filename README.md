# Avora Print

Online printing & customisation store for **Avora Print** (a unit of Avora Brands) — `https://print.avorabrands.in`.

Next.js 16 (App Router) · React 19 · PostgreSQL (Drizzle ORM) · Razorpay · SMTP email · local or Cloudinary file storage.

---

## Quick start (local development)

Requirements: Node.js 20.9+ (22 or 24 recommended).

```bash
npm install
cp .env.example .env.local      # then fill ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET
npm run setup                   # runs migrations + seeds catalogue, pages, FAQs, settings and the admin user
npm run dev                     # http://localhost:3000  ·  admin at /admin
```

Without `DATABASE_URL`, development uses an embedded PostgreSQL (PGlite) stored in `./.data/pglite`.
**Stop `npm run dev` before running `db:migrate` / `db:seed`** — the embedded database allows one process at a time.

Set `ALLOW_DEV_PAYMENTS=true` in `.env.local` to get a clearly-labelled "Simulate successful payment" button at checkout while Razorpay keys are absent. It is ignored when `NODE_ENV=production`.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run db:generate` | Create a SQL migration after editing `src/lib/db/schema.ts` |
| `npm run db:migrate` | Apply migrations in `./drizzle` |
| `npm run db:seed` | Upsert categories, products, solution pages, FAQs, policy pages, settings, admin user. Existing rows are kept unless `SEED_OVERWRITE=true`. |
| `npm run setup` | migrate + seed |
| `npm run typecheck` / `npm run lint` | Static checks |

---

## Deployment (production)

The app needs a **Node.js server** (not static hosting), a **PostgreSQL database** and, for local file storage, a **persistent disk**.

1. **Database** — create a PostgreSQL 15+ database (Supabase, Neon, Hostinger VPS, AWS RDS…). Set `DATABASE_URL` and `DATABASE_SSL=true` for managed providers.
2. **Environment** — set every variable from `.env.example` in your host's settings (`NEXT_PUBLIC_SITE_URL=https://print.avorabrands.in`, a long random `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, Razorpay, SMTP, storage).
3. **Build & initialise**
   ```bash
   npm ci
   npm run build
   npm run setup        # first deploy only (safe to re-run; it doesn't overwrite edited data)
   npm start            # serves on PORT (default 3000)
   ```
   Run `npm run db:migrate` on every later deploy that includes new migrations.
4. **Domain** — point `print.avorabrands.in` (CNAME/A record) at the server or platform, and enable HTTPS.
5. **Razorpay webhook** — Dashboard → Webhooks → add `https://print.avorabrands.in/api/webhooks/razorpay` with events `payment.captured`, `payment.failed`, `order.paid`; copy the secret into `RAZORPAY_WEBHOOK_SECRET`.
6. **Uploads** — with `STORAGE_DRIVER=local`, `UPLOAD_DIR` must be on a disk that survives redeploys (VPS / Docker volume). On serverless platforms use `STORAGE_DRIVER=cloudinary` (verify the integration with a test upload before launch).
7. **After launch** — log in at `/admin`, review prices (Products), delivery fees and GSTIN (Settings), policies (Website content → Pages), then tick "I have reviewed product prices…" in Settings.

Hosting notes: a Hostinger VPS / any Node host works with `npm start` behind a reverse proxy (Nginx/Caddy) and PM2/systemd. On Vercel, use an external Postgres and Cloudinary storage.

---

## How payments work

* Server recalculates every price from the database at checkout; the browser only sends selections.
* Orders get a unique number (`AVP-YYMMDD-XXXXXX`) and an idempotency key, so double-clicks never create duplicates.
* With Razorpay keys: a Razorpay order is created server-side → Checkout opens → `/api/payments/razorpay/verify` checks the HMAC signature **and** re-fetches the payment from Razorpay before marking the order paid. The webhook confirms payments even if the customer closes the browser. Both paths are idempotent.
* Without keys in production: orders are saved as **Awaiting payment** and the team is emailed to send a payment link; staff can record the payment (with reference) in the admin after confirming it in Razorpay/bank.
* Card details never touch this server.

## Roles

`admin` (everything) · `manager` (all but staff) · `designer` (orders, artwork/proofs, enquiries) · `support` (orders, enquiries, customers). Customers sign up from `/register`.

## Project structure

```
src/app/(site)/        public storefront, account, cart, checkout, order pages
src/app/admin/         admin panel (role-protected)
src/app/actions/       server actions (cart, checkout, forms, auth, admin/*)
src/app/api/           uploads, private files, public media, search, Razorpay verify + webhook, CSV export
src/lib/               db, auth, pricing engine, cart, orders, mail, storage, settings
src/data/              seed catalogue, templates, solution pages, FAQs, policies
drizzle/               SQL migrations
public/images/         Avora brand imagery (copied from /images)
```
