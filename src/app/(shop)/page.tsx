import Image from "next/image";
import Link from "next/link";
import { listProducts, priceRange, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { WORLD_ORDER, type WorldId } from "@/lib/worlds";
import { firstAvailable, toPayload } from "@/lib/payload";
import { Atelier, type StageItem } from "@/components/atelier/Atelier";
import { AddButton } from "@/components/shop/AddButton";
import { Mix } from "@/components/atelier/Mix";
import { Rail, type RailSet } from "@/components/atelier/Rail";
import "./home.css";

export const revalidate = 300;

const flatNotes = (n: Product["notes"]) => [...(n.top ?? []), ...(n.heart ?? []), ...(n.base ?? []), ...(n.accords ?? [])];

/* what is physically inside each set — read from SKKY's bundle photos and descriptions */
type Piece = { src: string; label: string; h: number; ar: number }; // h: hanging size, keeps the real difference between the formats
const creme = "/hero/creme.webp", stars = "/hero/stars.webp";
const SETS: Record<string, { pieces: [Piece, Piece] }> = {
  "mini-bundle": { pieces: [{ src: creme, label: "midnight crème · 30ml", h: 0.62, ar: 620 / 1400 }, { src: stars, label: "by the stars · 30ml", h: 0.62, ar: 618 / 1400 }] },
  "big-bundle": { pieces: [{ src: creme, label: "midnight crème · 120ml", h: 1, ar: 620 / 1400 }, { src: stars, label: "by the stars · 120ml", h: 1, ar: 618 / 1400 }] },
  "pen-spray-bundle": { pieces: [{ src: "/hero/set/pen-creme.webp", label: "midnight crème · 10ml pen spray", h: 0.86, ar: 136 / 1200 }, { src: "/hero/set/pen-stars.webp", label: "by the stars · 10ml pen spray", h: 0.86, ar: 137 / 1200 }] },
  "perfume-oil-bundle": { pieces: [{ src: "/hero/set/roll-creme.webp", label: "midnight crème perfume oil", h: 0.66, ar: 279 / 1200 }, { src: "/hero/set/roll-stars.webp", label: "by the stars perfume oil", h: 0.66, ar: 277 / 1200 }] },
};
const OIL_IMG: Record<string, string> = {
  "midnight-creme-perfume-oil": "/hero/set/roll-creme.webp",
  "by-the-stars-perfume-oil": "/hero/set/roll-stars.webp",
  "by-the-sea-perfume-oil": "/hero/set/roll-sea.webp",
};

export default function Home() {
  const fragrances = listProducts({ kind: "fragrance" });
  const bundles = listProducts({ kind: "bundle" }).filter((b) => SETS[b.handle]);
  const oils = listProducts({ kind: "oil" });

  // the shop window follows the season set in the dashboard: noël opens the show at christmas
  const items: StageItem[] = WORLD_ORDER.map((w) => fragrances.find((p) => p.world === w))
    .filter((p): p is Product => !!p)
    .map((p) => {
      const v = firstAvailable(p);
      return {
        world: p.world as WorldId,
        handle: p.handle,
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        notes: flatNotes(p.notes),
        from: priceRange(p).min,
        quick: v ? toPayload(p, v) : null,
      };
    });

  const sets: RailSet[] = bundles.map((b) => {
    const v = firstAvailable(b) ?? b.variants[0];
    return {
      id: b.id,
      handle: b.handle,
      title: b.title,
      pieces: SETS[b.handle].pieces,
      price: formatPrice(v.price),
      compareAt: v.compareAt && v.compareAt > v.price ? formatPrice(v.compareAt) : null,
      item: toPayload(b, v),
    };
  });

  return (
    <>
      {items.length > 0 && <Atelier items={items} />}

      <Mix items={items.filter((i) => i.world !== "noel")} />

      {sets.length > 0 && <Rail sets={sets} />}

      {oils.length > 0 && (
        <section className="oils2" aria-labelledby="oils-title">
          <header className="home-head wrap">
            <p className="label">perfume oils · 6ml</p>
            <h2 id="oils-title" className="display">
              the same scents, <em>closer to the skin.</em>
            </h2>
          </header>
          <div className="oils2__row wrap">
            {oils.map((o) => {
              const v = firstAvailable(o) ?? o.variants[0];
              const img = OIL_IMG[o.handle] ?? o.images[0]?.src;
              return (
                <article key={o.id} className="oil" data-world={o.world ?? ""}>
                  <Link href={`/products/${o.handle}`} className="oil__still" aria-label={o.title}>
                    {img && <Image src={img} alt="" width={600} height={1200} sizes="(max-width: 760px) 50vw, 22vw" loading="lazy" />}
                    {img && <span className="oil__sheen" style={{ "--m": `url(${img})` } as React.CSSProperties} />}
                  </Link>
                  <h3 className="display oil__name">
                    <Link href={`/products/${o.handle}`}>{o.title.replace(/ perfume oil$/, "")}</Link>
                  </h3>
                  <p className="oil__meta">
                    perfume oil · {v.title} · <span dir="ltr">{formatPrice(v.price)}</span>
                  </p>
                  <AddButton item={toPayload(o, v)} className="btn btn--sm" label="add to bag" />
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
