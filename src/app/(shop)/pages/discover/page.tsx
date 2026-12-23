import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listProducts, priceRange } from "@/lib/catalog";
import { MANIFESTO } from "@/lib/content";
import { formatPrice } from "@/lib/money";
import { WORLDS, WORLD_ORDER, type WorldId } from "@/lib/worlds";
import { Arrow } from "@/components/shop/icons";
import "../pages.css";

export const metadata: Metadata = { title: "discover SKKY", description: MANIFESTO.headline };
export const revalidate = 300;

export default function Discover() {
  const fragrances = listProducts({ kind: "fragrance" });
  const caps = WORLD_ORDER.map((id) => fragrances.find((p) => p.world === id)).filter((p) => !!p);

  return (
    <div className="info">
      <header className="info-hero wrap">
        <p className="label">discover SKKY</p>
        <h1 className="display info-hero__title">
          SKKY isn’t just a fragrance. <em>it’s a fashion piece.</em>
        </h1>
      </header>

      <section className="discover-lines wrap" aria-label="the SKKY manifesto">
        {MANIFESTO.lines.map((l, i) => (
          <p key={i} className="display discover-lines__line" style={{ "--i": i } as React.CSSProperties}>
            {l}
          </p>
        ))}
      </section>

      <section className="caps-wall" aria-labelledby="caps-title">
        <div className="wrap">
          <p className="label">the cap is the outfit</p>
          <h2 id="caps-title" className="display section-title">
            one bottle. <em>four characters.</em>
          </h2>
          <p className="caps-wall__intro">
            every SKKY bottle wears a sculpted cap, and every cap tells you who’s inside. pink for midnight crème, sand for by the stars, aqua for by the
            sea — and for christmas, noël put on a santa hat.
          </p>
        </div>
        <ul className="caps-wall__grid wrap">
          {caps.map((p, i) => {
            const w = WORLDS[p.world as WorldId];
            return (
              <li key={p.id} className="cap-card" style={{ "--c-bg": w.bg, "--c-ink": w.ink, "--c-deep": w.deep } as React.CSSProperties}>
                <Link href={`/products/${p.handle}`} className="cap-card__link">
                  <span className="cap-card__num display italic">0{i + 1}</span>
                  <span className="cap-card__img">
                    <Image src={p.images[0].src} alt={p.images[0].alt} width={520} height={520} sizes="(max-width: 700px) 80vw, 24vw" />
                  </span>
                  <span className="display italic cap-card__name">{p.title}</span>
                  <span className="cap-card__meta">
                    {w.verb} · from <span className="price">{formatPrice(priceRange(p).min)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="wrap info-cta">
        <p className="display">
          sweet but bold. <em>soft but addictive.</em>
        </p>
        <Link href="/#worlds" className="btn">
          enter the four worlds <Arrow />
        </Link>
      </section>
    </div>
  );
}
