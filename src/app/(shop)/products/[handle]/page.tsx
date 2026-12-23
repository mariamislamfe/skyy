import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getReviews, listProducts, priceRange, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { toPayload } from "@/lib/payload";
import { WORLDS, type WorldId } from "@/lib/worlds";
import { Gallery } from "@/components/product/Gallery";
import { ProductBuy } from "@/components/product/ProductBuy";
import { ReviewForm } from "@/components/product/ReviewForm";
import { Arrow, Star } from "@/components/shop/icons";
import "../product.css";

export const revalidate = 300;

export function generateStaticParams() {
  return listProducts().map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const p = getProduct(handle);
  if (!p) return { title: "not found" };
  return {
    title: p.title,
    description: p.tagline || p.description.slice(0, 150),
    openGraph: { images: p.images[0] ? [{ url: p.images[0].src }] : [] },
  };
}

const NEUTRAL = { bg: "#F3EEE7", ink: "#141013", accent: "#141013", deep: "#141013", word: "SKKY", onDeep: "#fbf8f4" };

function palette(p: Product) {
  const w = p.world && p.world in WORLDS ? WORLDS[p.world as WorldId] : null;
  return w ? { bg: w.bg, ink: w.ink, accent: w.accent, deep: w.deep, word: w.word, onDeep: w.onDeep } : NEUTRAL;
}

const KIND_LABEL: Record<Product["kind"], string> = { fragrance: "parfum", oil: "perfume oil", bundle: "bundle" };

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const p = getProduct(handle);
  if (!p) notFound();

  const pal = palette(p);
  const reviews = getReviews(p.id, 50);
  const { min } = priceRange(p);
  const options = p.variants.map((v) => ({ ...toPayload(p, v), compareAt: v.compareAt }));
  const notes = p.notes;
  const hasPyramid = !!(notes.top?.length || notes.heart?.length || notes.base?.length);
  const all = listProducts();
  // "try on another cap": the other worlds first, then the same world in another form
  const related = [
    ...all.filter((x) => x.kind === "fragrance" && x.id !== p.id && x.world !== p.world),
    ...all.filter((x) => x.id !== p.id && x.world && x.world === p.world),
  ].slice(0, 4);

  const details: [string, string | undefined][] = [
    ["performance", p.details.performance],
    ["how to apply", p.details.how_to_apply],
    ["when to wear", p.details.when_to_wear],
    ["why you’ll love it", p.details.why],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.tagline || p.description,
    image: p.images.map((i) => i.src),
    brand: { "@type": "Brand", name: "SKKY" },
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      name: v.title,
      price: (v.price / 100).toFixed(2),
      priceCurrency: "EGP",
      availability: v.available ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    })),
    ...(p.rating.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.average.toFixed(1), reviewCount: p.rating.count } } : {}),
  };

  return (
    <article
      className="pdp"
      data-kind={p.kind}
      data-world={p.world ?? "none"}
      style={{ "--w-bg": "#ffffff", "--w-ink": pal.ink, "--w-accent": pal.accent, "--w-deep": "#f7f3ee", "--w-on-deep": pal.ink } as React.CSSProperties}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="pdp__spread">
        <p className="pdp__word display italic" aria-hidden="true">
          {pal.word}
        </p>
        <div className="pdp__media">
          <Gallery images={p.images} title={p.title} />
        </div>

        <div className="pdp__info">
          <nav className="pdp__crumbs label" aria-label="Breadcrumb">
            <Link href="/">SKKY</Link> <span aria-hidden="true">/</span>{" "}
            <Link href={p.kind === "fragrance" ? "/collections/fragrance" : p.kind === "oil" ? "/collections/perfume-oil" : "/collections/bundles"}>
              {KIND_LABEL[p.kind]}
            </Link>
          </nav>
          {p.badge && <p className="pdp__badge">{p.badge}</p>}
          <h1 className="display pdp__title">{p.title}</h1>
          {p.tagline && <p className="pdp__tagline">{p.tagline}</p>}
          {p.rating.count > 0 && (
            <a href="#reviews" className="pdp__rating" aria-label={`rated ${p.rating.average.toFixed(1)} out of 5 from ${p.rating.count} reviews`}>
              <span className="stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} filled={n <= Math.round(p.rating.average)} />
                ))}
              </span>
              <span>
                {p.rating.average.toFixed(1)} · {p.rating.count} review{p.rating.count > 1 ? "s" : ""}
              </span>
            </a>
          )}

          <ProductBuy options={options} title={p.title} />

          <p className="pdp__cod muted">cash on delivery all over Egypt · the courier calls up to 3 times — keep your phone nearby.</p>

          {p.description && (
            <div className="pdp__desc">
              {p.description.split(/\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}

          <div className="pdp__details">
            {details
              .filter(([, v]) => v)
              .map(([k, v], i) => (
                <details key={k} className="acc" open={i === 0}>
                  <summary>
                    <span>{k}</span>
                    <span className="acc__plus" aria-hidden="true" />
                  </summary>
                  <div className="acc__body">
                    {v!.split(/\n+/).map((line, j) => (
                      <p key={j}>{line}</p>
                    ))}
                  </div>
                </details>
              ))}
          </div>
        </div>
      </div>

      {(hasPyramid || notes.accords?.length) && (
        <section className="notes-band" aria-labelledby="notes-title">
          <div className="wrap">
            <p className="label">what it’s wearing</p>
            <h2 id="notes-title" className="display notes-band__title">
              {hasPyramid ? (
                <>
                  the <em>notes</em>
                </>
              ) : (
                <>
                  the <em>accords</em>
                </>
              )}
            </h2>
            {hasPyramid ? (
              <ol className="pyramid">
                {(
                  [
                    ["top", notes.top, "the first impression"],
                    ["heart", notes.heart, "who it really is"],
                    ["base", notes.base, "what stays on your scarf"],
                  ] as const
                )
                  .filter(([, list]) => list?.length)
                  .map(([tier, list, sub]) => (
                    <li key={tier} className="pyramid__tier" data-tier={tier}>
                      <span className="label">
                        {tier} <span className="muted">· {sub}</span>
                      </span>
                      <span className="display pyramid__notes">{list!.join(" · ")}</span>
                    </li>
                  ))}
              </ol>
            ) : (
              <ul className="accords">
                {notes.accords!.map((a, i) => (
                  <li key={a} className="display accords__item" style={{ "--i": i } as React.CSSProperties}>
                    {a}
                  </li>
                ))}
              </ul>
            )}
            {p.world && p.world in WORLDS && p.kind === "fragrance" && (
              <Link href={`/#world-${p.world}`} className="notes-band__world">
                step into the {p.title} world <Arrow />
              </Link>
            )}
          </div>
        </section>
      )}

      <section id="reviews" className="pdp-reviews wrap section" aria-labelledby="reviews-title">
        <div className="pdp-reviews__head">
          <div>
            <p className="label">reviews</p>
            <h2 id="reviews-title" className="display section-title">
              {reviews.length ? (
                <>
                  what they <em>said</em>
                </>
              ) : (
                <>
                  be the <em>first</em>
                </>
              )}
            </h2>
            {p.rating.count > 0 && (
              <p className="pdp-reviews__avg">
                <span className="display">{p.rating.average.toFixed(1)}</span>
                <span className="muted">
                  / 5 · {p.rating.count} review{p.rating.count > 1 ? "s" : ""}
                </span>
              </p>
            )}
          </div>
          <ReviewForm productId={p.id} />
        </div>
        {reviews.length > 0 ? (
          <ul className="review-list">
            {reviews.map((r) => {
              const ar = /[؀-ۿ]/.test(r.body);
              return (
                <li key={r.id} className="review">
                  <span className="stars" aria-label={`${r.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} filled={n <= r.rating} />
                    ))}
                  </span>
                  <p className={ar ? "review__body ar" : "review__body"} dir={ar ? "rtl" : undefined} lang={ar ? "ar" : undefined}>
                    {r.body}
                  </p>
                  <p className="review__by muted">
                    {r.author}
                    {r.verified && <span className="review__verified"> · verified buyer</span>}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">no reviews yet for {p.title}.</p>
        )}
      </section>

      {related.length > 0 && (
        <section className="related section" aria-labelledby="related-title">
          <div className="wrap">
            <p className="label">try on another cap</p>
            <h2 id="related-title" className="display section-title">
              same bottle, <em>different outfit.</em>
            </h2>
          </div>
          <ul className="related__row wrap">
            {related.map((r) => {
              const rp = palette(r);
              return (
                <li key={r.id} className="related__item" style={{ "--r-bg": "#ffffff", "--r-ink": rp.ink } as React.CSSProperties}>
                  <Link href={`/products/${r.handle}`} className="related__link">
                    <span className="related__img">
                      <Image src={r.images[0]?.src ?? ""} alt={r.images[0]?.alt ?? r.title} width={420} height={420} sizes="(max-width: 700px) 70vw, 22vw" />
                    </span>
                    <span className="display italic related__name">{r.title}</span>
                    <span className="related__meta">
                      {KIND_LABEL[r.kind]} · from <span className="price">{formatPrice(priceRange(r).min)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="sr-only">from {formatPrice(min)}</p>
    </article>
  );
}
