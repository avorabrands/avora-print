import { SITE_URL } from "@/lib/format";
import type { ContactSettings } from "@/lib/settings";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organizationLd = (c: ContactSettings) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Avora Print",
  url: SITE_URL,
  logo: `${SITE_URL}/images/favicon-512.png`,
  parentOrganization: { "@type": "Organization", name: "Avora Brands", url: "https://avorabrands.in" },
  contactPoint: [{ "@type": "ContactPoint", telephone: c.phone, email: c.email, contactType: "customer service", areaServed: "IN" }],
  sameAs: [c.instagram, c.linkedin].filter(Boolean),
});

export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.href}` })),
});
