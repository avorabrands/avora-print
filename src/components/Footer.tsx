import Link from "next/link";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getCategoryTree } from "@/lib/catalog";
import { Logo } from "./Header";
import { NewsletterForm } from "./NewsletterForm";
import { MailIcon, PhoneIcon, WhatsAppIcon, ClockIcon, PinIcon } from "./icons";

export async function Footer() {
  const [s, tree] = await Promise.all([getSettings(), getCategoryTree()]);
  const c = s.contact;
  return (
    <>
      <section className="newsletter" aria-labelledby="nl-title">
        <div className="container newsletter__inner">
          <div>
            <h2 id="nl-title" className="h3">Print ideas, new products and genuine offers.</h2>
            <p className="muted mt-8">Occasional emails from Avora Print. No spam — unsubscribe any time.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>
      <footer className="footer">
        <div className="container footer__grid">
          <div className="footer__brand">
            <Logo />
            <p className="muted small mt-16" style={{ maxWidth: 340 }}>
              Make Your Brand Tangible. Premium printing, packaging and merchandise from Avora Brands — with in-house design support.
            </p>
            <ul className="mt-16 small" style={{ gap: 10 }}>
              <li className="row" style={{ gap: 8 }}><PhoneIcon size={16} /><a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></li>
              <li className="row" style={{ gap: 8 }}><WhatsAppIcon size={16} /><a href={whatsappLink(c.whatsapp, "Hi Avora Print, I have a printing enquiry.")} target="_blank" rel="noopener">WhatsApp us</a></li>
              <li className="row" style={{ gap: 8 }}><MailIcon size={16} /><a href={`mailto:${c.email}`}>{c.email}</a></li>
              <li className="row" style={{ gap: 8 }}><ClockIcon size={16} />{c.hours}</li>
              <li className="row" style={{ gap: 8, alignItems: "flex-start" }}><PinIcon size={16} />{c.address}</li>
            </ul>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              {tree.map((t) => <li key={t.id}><Link href={`/categories/${t.slug}`}>{t.name}</Link></li>)}
              <li><Link href="/products">All Products</Link></li>
            </ul>
          </div>
          <div>
            <h4>For Business</h4>
            <ul>
              <li><Link href="/bulk-orders">Bulk Orders</Link></li>
              <li><Link href="/corporate-gifting">Corporate Gifting</Link></li>
              <li><Link href="/business-solutions">Business Solutions</Link></li>
              <li><Link href="/design-services">Custom Design Services</Link></li>
              <li><Link href="/offers">Offers</Link></li>
            </ul>
          </div>
          <div>
            <h4>Help</h4>
            <ul>
              <li><Link href="/track-order">Track Order</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/shipping-policy">Shipping Policy</Link></li>
              <li><Link href="/return-policy">Return & Replacement</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About Avora Print</Link></li>
              <li><a href="https://avorabrands.in" target="_blank" rel="noopener">Avora Brands</a></li>
              <li><Link href="/account">My Account</Link></li>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms & Conditions</Link></li>
              {c.instagram && <li><a href={c.instagram} target="_blank" rel="noopener">Instagram</a></li>}
              {c.linkedin && <li><a href={c.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>}
            </ul>
          </div>
        </div>
        <div className="container footer__bottom">
          <span>© {new Date().getFullYear()} Avora Brands. All rights reserved.</span>
          <span>Secure payments by Razorpay · UPI · Cards · Net banking</span>
        </div>
      </footer>
      <a className="wa-float" href={whatsappLink(c.whatsapp, "Hi Avora Print, I need help with a printing order.")} target="_blank" rel="noopener" aria-label="Chat with Avora Print on WhatsApp">
        <WhatsAppIcon size={28} />
      </a>
    </>
  );
}
