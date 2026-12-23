import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS, getCollection, priceRange, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { firstAvailable, toPayload } from "@/lib/payload";
import { WORLDS, type WorldId } from "@/lib/worlds";
import { AddButton } from "@/components/shop/AddButton";
import { Arrow, Star } from "@/components/shop/icons";
import "../collection.css";

export const revalidate = 300;

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const c = COLLECTIONS.find((x) => x.handle === handle);
  return c ? { title: c.title, description: c.intro } : { title: "not found" };
}

const KIND: Record<Product["kind"], string> = { fragrance: "parfum", oil: "perfume oil", bundle: "bundle" };

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const col = getCollection(handle);
  if (!col) notFound();
  const { def, products } = col;

  return (
    <div className="rack">
      <header className="rack__head wrap">
        <p className="label">the rack · {products.length} piece{products.length === 1 ? "" : "s"}</p>
        <h1 className="display rack__title">
          {def.title.split(" ").map((w, i) => (i % 2 ? <em key={i}> {w}</em> : <span key={i}>{i ? " " : ""}{w}</span>))}
        </h1>
        <p className="rack__intro">{def.intro}</p>
        <nav className="rack__tabs" aria-label="Collections">
          {COLLECTIONS.map((c) => (
            <Link key={c.handle} href={`/collections/${c.handle}`} className="rack__tab" aria-current={c.handle === def.handle ? "page" : undefined}>
              {c.title}
            </Link>
          ))}
        </nav>
      </header>

      {products.length === 0 ? (
        <div className="wrap rack__empty">
          <p className="display italic">nothing on this rail right now.</p>
          <p className="muted">new pieces drop often — follow us on instagram so you don’t miss them.</p>
          <Link href="/collections/all" className="btn">
            see everything <Arrow />
          </Link>
        </div>
      ) : (
        <ol className="rack__list">
          {products.map((p, i) => {
            const w = p.world && p.world in WORLDS ? WORLDS[p.world as WorldId] : null;
            const v = firstAvailable(p);
            const { min, max } = priceRange(p);
            const compare = p.variants.find((x) => x.compareAt && x.compareAt > x.price);
            const sizes = p.variants.map((x) => x.title).join(" · ");
            return (
              <li
                key={p.id}
                className="rack-row"
                data-flip={i % 2 === 1}
                data-world={p.world ?? "none"}
                style={{ "--r-bg": "#ffffff", "--r-ink": w?.ink ?? "var(--ink)", "--r-deep": w?.deep ?? "var(--ink)" } as React.CSSProperties}
              >
                <span className="rack-row__word display italic" aria-hidden="true">
                  {w?.word ?? "SKKY"}
                </span>
                <Link href={`/products/${p.handle}`} className="rack-row__img" tabIndex={-1} aria-hidden="true">
                  {p.images[0] && (
                    <Image
                      src={p.images[0].src}
                      alt=""
                      width={760}
                      height={760}
                      sizes="(max-width: 800px) 86vw, 40vw"
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                    />
                  )}
                </Link>
                <div className="rack-row__body">
                  <p className="label">
                    Nº {String(i + 1).padStart(2, "0")} · {KIND[p.kind]}
                    {p.badge && <span className="rack-row__badge">{p.badge}</span>}
                  </p>
                  <h2 className="display rack-row__name">
                    <Link href={`/products/${p.handle}`}>{p.title}</Link>
                  </h2>
                  {p.tagline && <p className="rack-row__tagline">{p.tagline}</p>}
                  <p className="rack-row__meta">
                    <span>{sizes}</span>
                    {p.rating.count > 0 && (
                      <span className="rack-row__rating">
                        <Star /> {p.rating.average.toFixed(1)} ({p.rating.count})
                      </span>
                    )}
                  </p>
                  <p className="rack-row__price">
                    {compare && <s className="price muted">{formatPrice(compare.compareAt!)}</s>}
                    <span className="price">{min === max ? formatPrice(min) : `from ${formatPrice(min)}`}</span>
                  </p>
                  <div className="rack-row__actions">
                    {v ? (
                      <AddButton item={toPayload(p, v)} className="btn btn--sm" />
                    ) : (
                      <button className="btn btn--sm" disabled>
                        sold out
                      </button>
                    )}
                    <Link href={`/products/${p.handle}`} className="rack-row__more">
                      {p.variants.length > 1 ? "all sizes" : "details"} <Arrow />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
