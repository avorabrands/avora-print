import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { AccountNav } from "@/components/AccountNav";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("/account");
  return (
    <div className="container">
      <div className="shell">
        <aside>
          <p className="small muted" style={{ margin: "0 0 10px 12px" }}>Signed in as<br /><strong style={{ color: "var(--ink)" }}>{u.name}</strong></p>
          <AccountNav />
          <form action={logout} style={{ marginTop: 8 }}><button className="btn btn--ghost btn--sm">Log out</button></form>
          {u.role !== "customer" && <Link className="link small" style={{ marginLeft: 12 }} href="/admin">Open admin</Link>}
        </aside>
        <div style={{ minWidth: 0 }}>{children}</div>
      </div>
    </div>
  );
}
