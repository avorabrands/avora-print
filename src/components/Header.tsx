import Link from "next/link";
import Image from "next/image";
import { getNav } from "@/lib/nav";
import { getSettings } from "@/lib/settings";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { cartCount } from "@/lib/cart";
import { logout } from "@/app/actions/auth";
import { CartIcon, ChevronIcon, PaletteIcon, UserIcon } from "./icons";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { CategoryIcon } from "./CategoryIcon";
import { NavTab } from "./NavTab";
import { SearchBox } from "./SearchBox";
import { MobileDrawer } from "./MobileDrawer";
import { MegaMenuCloser } from "./MegaMenuCloser";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Avora Print home">
      <Image src="/images/logo-avora-prints-white.webp" alt="Avora Prints" width={2000} height={397} sizes="220px" loading="eager" />
    </Link>
  );
}

export async function Header() {
  const [{ tree, groups }, settings, user, count] = await Promise.all([getNav(), getSettings(), getCurrentUser(), cartCount()]);
  const staff = !!user && isStaff(user.role);
  const accountHref = user ? (staff ? "/admin" : "/account") : "/login";
  const accountLabel = user ? user.name.trim().split(/\s+/)[0] || "Account" : "Login";
  return (
    <>
      <MegaMenuCloser />
      <div className="topbar">
        <div className="container topbar__inner">
          <nav className="topbar__tabs" aria-label="Avora Print services">
            <div className="toptab toptab--on"><Logo /></div>
            <Link href="/design-services" className="toptab"><PaletteIcon />Design Help</Link>
          </nav>
          <AnnouncementTicker messages={settings.announcements} />
        </div>
      </div>
      <header className="header">
        <div className="container header__bar">
          <MobileDrawer
            groups={groups.filter((g) => g.href !== "/").map((g) => ({ label: g.label, href: g.href, children: g.category?.children.map((c) => ({ name: c.name, slug: c.slug })) ?? [] }))}
            extra={[...tree.filter((t) => !groups.some((g) => g.category?.id === t.id)).map((t) => ({ label: t.name, href: `/categories/${t.slug}` })), { label: "Business Solutions", href: "/business-solutions" }, { label: "Custom Design Services", href: "/design-services" }, { label: "Track Order", href: "/track-order" }, { label: "Help & FAQ", href: "/faq" }, { label: "Contact Us", href: "/contact" }]}
            loggedIn={!!user}
          />
          <div className="header__logo"><Logo /></div>
          <div className="header__search" role="search">
            <SearchBox />
          </div>
          <nav className="header__actions" aria-label="Account and cart">
            <div className="hmenu">
              <Link href={accountHref} className="hmenu__btn"><UserIcon /><span className="lbl">{accountLabel}</span><ChevronIcon className="hmenu__chev" /></Link>
              <div className="hmenu__panel">
                {user ? (
                  <>
                    {staff && <Link href="/admin">Admin dashboard</Link>}
                    <Link href="/account">My account</Link>
                    <Link href="/account/orders">Orders</Link>
                    <Link href="/wishlist">Wishlist</Link>
                    <Link href="/account/addresses">Saved addresses</Link>
                    <form action={logout}><button>Log out</button></form>
                  </>
                ) : (
                  <>
                    <Link href="/login">Login</Link>
                    <Link href="/register">Create an account</Link>
                    <Link href="/wishlist">Wishlist</Link>
                    <Link href="/track-order">Track an order</Link>
                  </>
                )}
              </div>
            </div>
            <div className="hmenu hmenu--more">
              <Link href="/contact" className="hmenu__btn"><span>More</span><ChevronIcon className="hmenu__chev" /></Link>
              <div className="hmenu__panel">
                <Link href="/track-order">Track order</Link>
                <Link href="/business-solutions">Business solutions</Link>
                <Link href="/corporate-gifting">Corporate gifting</Link>
                <Link href="/offers">Offers</Link>
                <Link href="/faq">Help centre</Link>
                <Link href="/contact">Contact us</Link>
              </div>
            </div>
            <Link href="/cart" className="hmenu__btn header__cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
              <span className="header__carticon"><CartIcon />{count > 0 && <span className="badge-count">{count}</span>}</span>
              <span className="lbl">Cart</span>
            </Link>
          </nav>
        </div>
      </header>
        <nav className="nav" aria-label="Product categories">
          <div className="container" style={{ position: "relative" }}>
            <ul className="nav__list">
              {groups.map((g) => (
                <li key={g.label} className="nav__item">
                  <NavTab href={g.href} match={g.match}>
                    <CategoryIcon name={g.icon} />
                    <span>{g.label}</span>
                  </NavTab>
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
    </>
  );
}
