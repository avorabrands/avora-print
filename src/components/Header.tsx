import Link from "next/link";
import Image from "next/image";
import { getNav } from "@/lib/nav";
import { getSettings } from "@/lib/settings";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { cartCount } from "@/lib/cart";
import { CartIcon, HeartIcon, UserIcon } from "./icons";
import { AnnouncementBar } from "./AnnouncementBar";
import { SearchBox } from "./SearchBox";
import { MobileDrawer } from "./MobileDrawer";
import { MegaMenuCloser } from "./MegaMenuCloser";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Avora Print home">
      <Image src="/images/logo-avora-prints.webp" alt="Avora Prints" width={2000} height={401} sizes="220px" priority />
    </Link>
  );
}

export async function Header() {
  const [{ tree, groups }, settings, user, count] = await Promise.all([getNav(), getSettings(), getCurrentUser(), cartCount()]);
  return (
    <>
      <AnnouncementBar messages={settings.announcements} />
      <MegaMenuCloser />
      <header className="header">
        <div className="container header__bar">
          <MobileDrawer
            groups={groups.map((g) => ({ label: g.label, href: g.href, children: g.category?.children.map((c) => ({ name: c.name, slug: c.slug })) ?? [] }))}
            extra={[...tree.filter((t) => !groups.some((g) => g.category?.id === t.id)).map((t) => ({ label: t.name, href: `/categories/${t.slug}` })), { label: "Business Solutions", href: "/business-solutions" }, { label: "Custom Design Services", href: "/design-services" }, { label: "Track Order", href: "/track-order" }, { label: "Help & FAQ", href: "/faq" }, { label: "Contact Us", href: "/contact" }]}
            loggedIn={!!user}
          />
          <Logo />
          <div className="header__search" role="search">
            <SearchBox />
          </div>
          <nav className="header__actions" aria-label="Account and cart">
            <Link href={user ? (isStaff(user.role) ? "/admin" : "/account") : "/login"} className="icon-btn">
              <UserIcon />
              <span className="lbl">{user ? (isStaff(user.role) ? "Admin" : "Account") : "Login"}</span>
            </Link>
            <Link href="/wishlist" className="icon-btn icon-btn--wishlist">
              <HeartIcon />
              <span className="lbl">Wishlist</span>
            </Link>
            <Link href="/cart" className="icon-btn" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
              <CartIcon />
              <span className="lbl">Cart</span>
              {count > 0 && <span className="badge-count">{count}</span>}
            </Link>
          </nav>
        </div>
        <nav className="nav" aria-label="Product categories">
          <div className="container" style={{ position: "relative" }}>
            <ul className="nav__list">
              {groups.map((g) => (
                <li key={g.label} className="nav__item">
                  <Link href={g.href} className={`nav__link${g.label === "Bulk Orders" ? " nav__link--highlight" : ""}`}>
                    {g.label}
                  </Link>
                  {g.label === "All Products" ? (
                    <div className="mega mega--all" role="region" aria-label="All product categories">
                      <div className="container mega__inner" style={{ gridTemplateColumns: "1fr" }}>
                        <div className="mega__cols mega__cols--groups">
                          {tree.map((t) => (
                            <div key={t.id} className="mega__group">
                              <h4><Link href={`/categories/${t.slug}`}>{t.name}</Link></h4>
                              {t.children.slice(0, 4).map((c) => (
                                <Link key={c.id} href={`/categories/${c.slug}`}>{c.name}</Link>
                              ))}
                              {t.children.length > 4 && <Link href={`/categories/${t.slug}`} className="link mega__more">View all {t.children.length} →</Link>}
                            </div>
                          ))}
                        </div>
                        <div className="mega__foot">
                          <span className="muted small">Can&apos;t find what you need? Our team prints custom requirements too.</span>
                          <div className="row">
                            <Link href="/categories" className="arrow-link">All categories</Link>
                            <Link href="/products" className="arrow-link">View all products</Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : g.category ? (
                    <div className="mega" role="region" aria-label={`${g.label} menu`}>
                      <div className="container mega__inner">
                        <div>
                          <div className="mega__cols">
                            {g.category.children.map((c) => (
                              <Link key={c.id} href={`/categories/${c.slug}`} className="mega__link">
                                {c.image && <Image src={c.image} alt="" width={44} height={44} />}
                                <span>{c.name}</span>
                              </Link>
                            ))}
                          </div>
                          {g.featured.length > 0 && (
                            <div className="mt-16">
                              <p className="xs muted" style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", margin: "8px 8px" }}>Featured</p>
                              <div className="row" style={{ gap: 8 }}>
                                {g.featured.map((f) => (
                                  <Link key={f.slug} href={`/products/${f.slug}`} className="mega__link" style={{ border: "1px solid var(--line)" }}>
                                    {f.image && <Image src={f.image} alt="" width={44} height={44} />}
                                    <span>{f.name}</span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <aside className="mega__promo">
                          {g.category.bannerImage && <Image src={g.category.bannerImage} alt="" width={300} height={225} />}
                          <div>
                            <p className="h4">{g.category.name}</p>
                            <p className="small muted" style={{ margin: "4px 0 10px" }}>{g.category.tagline}</p>
                            <Link href={`/categories/${g.category.slug}`} className="arrow-link">View all products</Link>
                          </div>
                        </aside>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>
    </>
  );
}
