"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "./icons";
import { SearchOverlay } from "./SearchOverlay";

const NAV = [
  { href: "/collections/fragrance", label: "fragrances" },
  { href: "/collections/bundles", label: "bundles" },
  { href: "/collections/perfume-oil", label: "perfume oils" },
];

export function Header() {
  const pathname = usePathname();
  const { count, ready, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // close the mobile menu after navigating
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <>
      <header className="header" data-scrolled={scrolled}>
        <nav className="header__nav" aria-label="Main">
          {NAV.slice(0, 3).map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <button className="icon-btn menu-btn" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <MenuIcon />
        </button>
        <Link href="/" className="header__logo wordmark" aria-label="SKKY home">
          SKKY
        </Link>
        <div className="header__actions">
          <button className="icon-btn" aria-label="Search" onClick={() => setSearch(true)}>
            <SearchIcon />
          </button>
          <button className="icon-btn" aria-label={`Cart, ${count} items`} onClick={() => setOpen(true)}>
            <BagIcon />
            {ready && count > 0 && <span className="cart-count">{count}</span>}
          </button>
        </div>
      </header>

      <div className="mobile-nav" data-open={menu} aria-hidden={!menu}>
        <button className="icon-btn mobile-nav__close" aria-label="Close menu" onClick={() => setMenu(false)}>
          <CloseIcon />
        </button>
        <Link href="/">home</Link>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href}>
            {n.label}
          </Link>
        ))}
        <Link href="/pages/contact">exchange & refund</Link>
      </div>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}
