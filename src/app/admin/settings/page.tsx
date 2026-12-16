import { requireStaff } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveContact, saveShipping, saveTax } from "@/app/actions/admin/settings";
import { razorpayEnabled } from "@/lib/razorpay";
import { paymentMode } from "@/lib/payment-mode";
import { storageDriver } from "@/lib/storage";

export const metadata = { title: "Settings" };

const Env = ({ k, ok }: { k: string; ok: boolean }) => <li><code>{k}</code> <span className={`tag ${ok ? "tag--success" : "tag--warn"}`}>{ok ? "set" : "not set"}</span></li>;

export default async function Settings() {
  await requireStaff("settings");
  const st = await getSettings();
  const c = st.contact;
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Settings</h1></div>
      <section className="card card--pad">
        <h2 className="h4">Integrations status</h2>
        <p className="small muted">Secrets are configured as server environment variables, never in this panel.</p>
        <ul className="small stack" style={{ listStyle: "none", gap: 6, marginTop: 10 }}>
          <li>Payment mode: <strong>{paymentMode()}</strong> {paymentMode() === "payment-link" && <span className="muted">— orders are placed as &ldquo;awaiting payment&rdquo; until Razorpay keys are added.</span>}</li>
          <Env k="RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET" ok={razorpayEnabled()} />
          <Env k="RAZORPAY_WEBHOOK_SECRET" ok={!!process.env.RAZORPAY_WEBHOOK_SECRET} />
          <Env k="DATABASE_URL" ok={!!process.env.DATABASE_URL} />
          <Env k="SMTP_HOST (email)" ok={!!process.env.SMTP_HOST} />
          <Env k="NOTIFY_EMAIL (team alerts)" ok={!!process.env.NOTIFY_EMAIL} />
          <Env k="GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (Continue with Google)" ok={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
          <li>File storage: <strong>{storageDriver() === "blob" ? "Vercel Blob (private)" : storageDriver()}</strong>{storageDriver() === "local" && <span className="muted"> — make sure UPLOAD_DIR is on a persistent disk.</span>}</li>
        </ul>
      </section>
      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad">
          <h2 className="h4">Business contact (shown on the site)</h2>
          <AdminForm action={saveContact}>
            <div className="form-row"><div className="field"><label>Phone</label><input name="phone" className="input" defaultValue={c.phone} /></div><div className="field"><label>WhatsApp (with country code)</label><input name="whatsapp" className="input" defaultValue={c.whatsapp} /></div></div>
            <div className="field"><label>Email</label><input name="email" className="input" defaultValue={c.email} /></div>
            <div className="field"><label>Hours</label><input name="hours" className="input" defaultValue={c.hours} /></div>
            <div className="field"><label>Address</label><input name="address" className="input" defaultValue={c.address} /></div>
            <div className="field"><label>Secondary address</label><input name="secondaryAddress" className="input" defaultValue={c.secondaryAddress} /></div>
            <div className="form-row"><div className="field"><label>Instagram URL</label><input name="instagram" className="input" defaultValue={c.instagram} /></div><div className="field"><label>LinkedIn URL</label><input name="linkedin" className="input" defaultValue={c.linkedin} /></div></div>
          </AdminForm>
        </section>
        <section className="card card--pad">
          <h2 className="h4">Tax, uploads &amp; pricing review</h2>
          <AdminForm action={saveTax}>
            <div className="field"><label>Company GSTIN (enables GST tax invoices)</label><input name="gstin" className="input" defaultValue={st.tax.gstin} maxLength={15} /></div>
            <div className="field"><label>Default GST %</label><input name="defaultGstRate" type="number" step="0.01" className="input" defaultValue={st.tax.defaultGstRate} /></div>
            <p className="xs muted">Product prices are entered before GST; GST is added per product rate at checkout.</p>
            <div className="form-row"><div className="field"><label>Max upload size (MB)</label><input name="maxSizeMb" type="number" className="input" defaultValue={st.uploads.maxSizeMb} /></div><div className="field"><label>Allowed artwork types</label><input name="allowed" className="input" defaultValue={st.uploads.allowed.join(", ")} /></div></div>
            <label className="checkbox"><input type="checkbox" name="pricingReviewed" defaultChecked={st.pricingReviewed} /> I have reviewed product prices, delivery fees and tax settings</label>
          </AdminForm>
        </section>
      </div>
      <section className="card card--pad">
        <h2 className="h4">Delivery methods</h2>
        <AdminForm action={saveShipping}>
          <div className="grid grid--3">
            {st.shipping.methods.map((m) => (
              <fieldset key={m.id} className="stack" style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 14, gap: 8 }}>
                <legend className="small" style={{ fontWeight: 700, padding: "0 6px" }}>{m.id}</legend>
                <div className="field"><label>Label</label><input name={`${m.id}.label`} className="input" defaultValue={m.label} /></div>
                <div className="field"><label>Description</label><input name={`${m.id}.description`} className="input" defaultValue={m.description} /></div>
                <div className="form-row"><div className="field"><label>Fee ₹</label><input name={`${m.id}.fee`} type="number" className="input" defaultValue={m.fee} /></div><div className="field"><label>Free above ₹</label><input name={`${m.id}.freeAbove`} type="number" className="input" defaultValue={m.freeAbove ?? ""} /></div></div>
                <label className="checkbox small"><input type="checkbox" name={`${m.id}.enabled`} defaultChecked={m.enabled} /> Enabled</label>
              </fieldset>
            ))}
          </div>
        </AdminForm>
      </section>
    </div>
  );
}
