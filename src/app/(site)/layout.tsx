import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd, organizationLd } from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";

/** Catalogue, prices, cart and settings come from the database on every request. */
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <JsonLd data={organizationLd(s.contact)} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
