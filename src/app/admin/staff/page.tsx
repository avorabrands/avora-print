import { asc, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveStaff, toggleUserActive } from "@/app/actions/admin/settings";
import { dateFmt } from "@/lib/format";
import { PasswordInput } from "@/components/PasswordInput";

export const metadata = { title: "Staff & roles" };

export default async function Staff() {
  const me = await requireStaff("staff");
  const rows = await db.select().from(users).where(ne(users.role, "customer")).orderBy(asc(users.name));
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Staff &amp; roles</h1></div>
      <div className="card card--pad small">
        <strong>Roles</strong>
        <ul style={{ marginTop: 6 }}>
          <li><strong>admin</strong> — everything, including staff and settings</li>
          <li><strong>manager</strong> — products, orders, enquiries, customers, promotions, content, reports, settings</li>
          <li><strong>designer</strong> — orders, artwork &amp; proofs, enquiries</li>
          <li><strong>support</strong> — orders, enquiries, customers</li>
        </ul>
      </div>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last login</th><th></th></tr></thead>
        <tbody>{rows.map((u) => <tr key={u.id}><td>{u.name}{!u.isActive && <span className="tag tag--danger" style={{ marginLeft: 6 }}>disabled</span>}</td><td>{u.email}</td><td>{u.role}</td><td className="small">{u.lastLoginAt ? dateFmt(u.lastLoginAt, true) : "—"}</td><td>{u.id !== me.id && <form action={toggleUserActive.bind(null, u.id)}><button className="btn btn--ghost btn--sm">{u.isActive ? "Disable" : "Enable"}</button></form>}</td></tr>)}</tbody>
      </table></div>
      <section className="card card--pad" style={{ maxWidth: 640 }}>
        <h2 className="h4">Add staff or change a role</h2>
        <p className="small muted">Enter an existing user&apos;s email to change their role (choose &ldquo;customer&rdquo; to remove admin access). For a new person, also enter name and a temporary password.</p>
        <AdminForm action={saveStaff} submit="Save" resetOnSuccess>
          <div className="form-row"><div className="field"><label>Email</label><input name="email" type="email" className="input" required /></div><div className="field"><label>Role</label><select name="role" defaultValue="support"><option>admin</option><option>manager</option><option>designer</option><option>support</option><option>customer</option></select></div></div>
          <div className="form-row"><div className="field"><label>Name (new staff)</label><input name="name" className="input" /></div><div className="field"><label>Temporary password (new staff)</label><PasswordInput name="password" className="input" autoComplete="new-password" /></div></div>
        </AdminForm>
      </section>
    </div>
  );
}
