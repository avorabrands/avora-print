import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveAnnouncements } from "@/app/actions/admin/settings";

export const metadata = { title: "Website content" };

export default async function Content() {
  await requireStaff("content");
  const st = await getSettings();
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Website content</h1></div>
      <div className="grid grid--4">
        {[["/admin/content/banners", "Banners", "Homepage hero and promo banners"], ["/admin/content/faqs", "FAQs", "Help Center and homepage FAQs"], ["/admin/content/pages", "Pages & policies", "About, shipping, returns, privacy, terms"], ["/admin/content/solutions", "Business solutions", "Industry landing pages"]].map(([h, t, d]) => (
          <Link key={h} href={h} className="card card--pad"><h2 className="h4">{t}</h2><p className="small muted">{d}</p></Link>
        ))}
      </div>
      <section className="card card--pad" style={{ maxWidth: 820 }}>
        <h2 className="h4">Announcement bar</h2>
        <p className="small muted">One message per line. Optionally add a link: <code>Message | /path</code>. Only advertise offers that are actually configured (see Coupons).</p>
        <AdminForm action={saveAnnouncements}>
          <textarea name="announcements" className="textarea" defaultValue={st.announcements.map((a) => (a.href ? `${a.text} | ${a.href}` : a.text)).join("\n")} aria-label="Announcements" />
        </AdminForm>
      </section>
    </div>
  );
}
