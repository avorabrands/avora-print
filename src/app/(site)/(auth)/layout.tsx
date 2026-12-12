export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="container" style={{ maxWidth: 520, padding: "48px 16px 80px" }}><div className="card card--pad" style={{ padding: 32 }}>{children}</div></div>;
}
