import type { Metadata } from "next";
import { getSettings, whatsappLink } from "@/lib/settings";
import { ContactForm } from "@/components/EnquiryForms";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Contact Avora Print", description: "Contact the Avora Print team in Bengaluru by phone, WhatsApp or email for product questions, orders and artwork support.", alternates: { canonical: "/contact" } };

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string; order?: string }> }) {
  const { topic, order } = await searchParams;
  const { contact } = await getSettings();
  return (
    <div className="container">
      <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      <div className="split" style={{ alignItems: "start", padding: "16px 0 72px" }}>
        <div className="stack">
          <h1 className="h1" style={{ fontSize: "clamp(30px,4vw,46px)" }}>Talk to the Avora team</h1>
          <p className="lead">Questions about a product, an order, or your artwork? We&apos;re happy to help.</p>
          <ul className="stack" style={{ listStyle: "none", gap: 14 }}>
            <li className="row" style={{ gap: 12 }}><PhoneIcon /><a className="link" href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></li>
            <li className="row" style={{ gap: 12 }}><WhatsAppIcon size={22} /><a className="link" href={whatsappLink(contact.whatsapp, "Hi Avora Print, I have a question.")} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></li>
            <li className="row" style={{ gap: 12 }}><MailIcon /><a className="link" href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li className="row" style={{ gap: 12, alignItems: "flex-start" }}><PinIcon /><span>{contact.address}{contact.secondaryAddress && <><br /><span className="muted small">Also at: {contact.secondaryAddress}</span></>}</span></li>
            <li className="row" style={{ gap: 12 }}><ClockIcon /><span>{contact.hours}</span></li>
          </ul>
        </div>
        <div className="card card--pad" style={{ padding: 28 }}>
          <h2 className="h3" style={{ marginBottom: 16 }}>Send us a message</h2>
          <ContactForm subject={topic} order={order} />
        </div>
      </div>
    </div>
  );
}
