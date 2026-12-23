"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/admin", label: "overview", exact: true },
  { href: "/admin/orders", label: "orders", count: "orders" as const },
  { href: "/admin/products", label: "products" },
  { href: "/admin/seasons", label: "seasons & themes", star: true },
  { href: "/admin/reviews", label: "reviews", count: "reviews" as const },
  { href: "/admin/messages", label: "messages", count: "messages" as const },
  { href: "/admin/subscribers", label: "subscribers" },
  { href: "/admin/settings", label: "store settings" },
  { href: "/admin/account", label: "account" },
];

export function AdminNav({
  counts,
  email,
  season,
  signOut,
}: {
  counts: { orders: number; reviews: number; messages: number };
  email: string;
  season: { name: string; accent: string };
  signOut: () => Promise<void>;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the phone menu after navigating
  useEffect(() => setOpen(false), [path]);

  return (
    <aside className="adm-nav" data-open={open}>
      <div className="adm-nav__top">
        <Link href="/admin" className="wordmark adm-nav__brand">
          SKKY
        </Link>
        <button className="adm-nav__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="adm-links">
          {open ? "close" : "menu"}
        </button>
      </div>
      <nav id="adm-links" className="adm-nav__links" aria-label="Dashboard">
        {LINKS.map((l) => {
          const active = l.exact ? path === l.href : path.startsWith(l.href);
          const n = l.count ? counts[l.count] : 0;
          return (
            <Link key={l.href} href={l.href} className="adm-nav__link" aria-current={active ? "page" : undefined}>
              <span>{l.label}</span>
              {n > 0 && <span className="adm-badge">{n}</span>}
              {l.star && (
                <span className="adm-nav__season" style={{ background: season.accent }} title={`live: ${season.name}`} aria-label={`live theme: ${season.name}`} />
              )}
            </Link>
          );
        })}
      </nav>
      <div className="adm-nav__foot">
        <a href="/" target="_blank" rel="noopener noreferrer" className="adm-nav__store">
          view store ↗
        </a>
        <p className="adm-nav__email">{email}</p>
        <form action={signOut}>
          <button className="adm-link">sign out</button>
        </form>
      </div>
    </aside>
  );
}
