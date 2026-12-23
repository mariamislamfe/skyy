"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice, GIRL_MATH } from "@/lib/money";
import { useCart, MAX_QTY } from "@/components/shop/CartProvider";
import type { AddPayload } from "@/components/shop/AddButton";

type Opt = AddPayload & { compareAt: number | null };

/** Size picker + quantity + add to bag / buy now, with a sticky bar on phones once the main button scrolls away. */
export function ProductBuy({ options, title }: { options: Opt[]; title: string }) {
  const { add } = useCart();
  const router = useRouter();
  const firstOk = Math.max(0, options.findIndex((o) => o.available));
  const [idx, setIdx] = useState(firstOk);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [sticky, setSticky] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const opt = options[idx] ?? options[0];
  const allSoldOut = options.every((o) => !o.available);
  const math = GIRL_MATH[opt.variantTitle.replace(/\s/g, "").toLowerCase()];

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const line = () => {
    const { available: _a, compareAt: _c, ...l } = opt;
    void _a;
    void _c;
    return l;
  };

  const addToBag = () => {
    if (!opt.available) return;
    add(line(), qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };
  const buyNow = () => {
    if (!opt.available) return;
    add(line(), qty, { silent: true });
    router.push("/checkout");
  };

  return (
    <div className="buy">
      {options.length > 1 ? (
        <fieldset className="buy__sizes">
          <legend className="label">size</legend>
          <div className="buy__pills" role="radiogroup" aria-label="size">
            {options.map((o, i) => (
              <button
                key={o.variantId}
                type="button"
                role="radio"
                aria-checked={i === idx}
                aria-label={`${o.variantTitle}, ${o.available ? formatPrice(o.price) : "sold out"}`}
                className="size-pill"
                data-soldout={!o.available}
                onClick={() => {
                  setIdx(i);
                  setQty(1);
                }}
              >
                <span className="size-pill__ml">{o.variantTitle}</span>
                <span className="size-pill__price price">{o.available ? formatPrice(o.price) : "sold out"}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="label buy__single">{opt.variantTitle}</p>
      )}

      <div className="buy__price">
        <span className="price buy__now">{formatPrice(opt.price)}</span>
        {opt.compareAt && opt.compareAt > opt.price && (
          <>
            <s className="price muted">{formatPrice(opt.compareAt)}</s>
            <span className="buy__save">save {formatPrice(opt.compareAt - opt.price)}</span>
          </>
        )}
      </div>

      {math && opt.available && (
        <p className="buy__math">
          <span className="label">girl math</span> {opt.variantTitle} ≈ {math[0]}–{math[1]} occasions → about{" "}
          <span className="price">{formatPrice(Math.round(opt.price / math[1] / 100) * 100)}</span>–
          <span className="price">{formatPrice(Math.round(opt.price / math[0] / 100) * 100)}</span> a night out. basically free.
        </p>
      )}

      <div className="buy__row" ref={mainRef}>
        <div className="qty" aria-label="quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || !opt.available} aria-label="decrease quantity">
            −
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY || !opt.available} aria-label="increase quantity">
            +
          </button>
        </div>
        <button className="btn buy__add" onClick={addToBag} disabled={!opt.available}>
          {!opt.available ? (allSoldOut ? "sold out" : `${opt.variantTitle} is sold out`) : added ? "added ✓" : `add to bag`}
          {opt.available && <span className="price">· {formatPrice(opt.price * qty)}</span>}
        </button>
      </div>
      {opt.available && (
        <button className="btn btn--ghost btn--block buy__now-btn" onClick={buyNow}>
          buy it now · cash on delivery
        </button>
      )}

      <div className="buy-sticky" data-show={sticky && opt.available} aria-hidden={!sticky}>
        <span className="buy-sticky__name">
          <span className="display italic">{title}</span> <span className="muted">· {opt.variantTitle}</span>
        </span>
        <button className="btn btn--sm" onClick={addToBag} tabIndex={sticky ? 0 : -1}>
          {added ? "added ✓" : "add"} <span className="price">· {formatPrice(opt.price)}</span>
        </button>
      </div>
    </div>
  );
}
