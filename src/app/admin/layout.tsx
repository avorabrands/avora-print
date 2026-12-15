import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { requireStaff, can } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { AdminNav } from "@/components/admin/AdminNav";
import { logout } from "@/app/actions/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Avora Print Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireStaff("dashboard");
  const settings = await getSettings();
  const links = ([
    ["/admin", "Dashboard", "dashboard"], ["/admin/orders", "Orders", "orders"], ["/admin/enquiries", "Enquiries & quotes", "enquiries"],
    ["/admin/products", "Products", "products"], ["/admin/categories", "Categories", "products"], ["/admin/customers", "Customers", "customers"],
    ["/admin/coupons", "Coupons", "promotions"], ["/admin/reviews", "Reviews", "content"], ["/admin/content", "Website content", "content"],
    ["/admin/reports", "Reports", "reports"], ["/admin/settings", "Settings", "settings"], ["/admin/staff", "Staff & roles", "staff"], ["/admin/activity", "Activity log", "reports"],
  ] as const).filter(([, , p]) => can(u.role, p)).map(([href, label]) => ({ href, label }));
  return (
    <div className="admin">
      <aside className="admin__side">
        <Link href="/admin" className="logo admin__logo" aria-label="Avora Prints admin home"><Image src="/images/logo-avora-prints.webp" alt="Avora Prints" width={2000} height={401} sizes="180px" priority /></Link>
        <AdminNav links={links} />
        <div className="muted admin__user">
          <span className="admin__who">{u.name} · {u.role}</span><br />
          <Link className="link" href="/" target="_blank">View site</Link>
          <form action={logout}><button className="link">Log out</button></form>
        </div>
      </aside>
      <main className="admin__main">
        {!settings.pricingReviewed && can(u.role, "settings") && (
          <div className="alert alert--warn small" style={{ marginBottom: 16 }}>
            <strong>Prices need review.</strong> Product prices, shipping fees and tax settings were loaded as sample starting values. Review them in <Link className="link" href="/admin/products">Products</Link> and <Link className="link" href="/admin/settings">Settings</Link>, then mark pricing as reviewed.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
