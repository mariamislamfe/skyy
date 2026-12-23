"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { formatPrice } from "@/lib/money";
import { worldOf } from "@/lib/worlds";
import { MAX_QTY, useCart } from "./CartProvider";
import { Arrow, CloseIcon } from "./icons";

export function CartDrawer({ freeShipping, deliveryText }: { freeShipping: boolean; deliveryText: string }) {
  const { lines, open, setOpen, setQty, remove, subtotal, count } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <>
      <div className="scrim" data-open={open} onClick={() => setOpen(false)} />
      <aside className="drawer" data-open={open} aria-hidden={!open} aria-label="Cart" role="dialog" aria-modal="true">
        <div className="drawer__head">
          <p className="display" style={{ fontSize: 30 }}>
            your bag <span className="muted" style={{ fontSize: 16, fontFamily: "var(--f-ui)" }}>({count})</span>
          </p>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        <div className="drawer__body">
          {lines.length === 0 ? (
            <div className="cart-empty">
              <p className="display italic">empty, for now.</p>
              <p className="muted">every outfit needs its finishing piece.</p>
              <Link href="/collections/fragrance" className="btn" onClick={() => setOpen(false)}>
                find your scent <Arrow />
              </Link>
            </div>
          ) : (
            <ul className="cart-lines">
              {lines.map((l) => {
                const w = worldOf(l.world);
                return (
                  <li key={l.variantId} className="cart-line">
                    <Link
                      href={`/products/${l.handle}`}
                      className="cart-line__img"
                      style={{ background: w?.bg ?? "var(--paper-2)" }}
                      onClick={() => setOpen(false)}
                    >
                      <Image src={l.image} alt="" width={84} height={84} sizes="84px" />
                    </Link>
                    <div className="cart-line__info">
                      <Link href={`/products/${l.handle}`} onClick={() => setOpen(false)} className="cart-line__title">
                        {l.title}
                      </Link>
                      <span className="muted">{l.variantTitle}</span>
                      <div className="qty" aria-label={`Quantity for ${l.title}`}>
                        <button onClick={() => setQty(l.variantId, l.qty - 1)} aria-label="Decrease quantity">
                          −
                        </button>
                        <span aria-live="polite">{l.qty}</span>
                        <button onClick={() => setQty(l.variantId, l.qty + 1)} aria-label="Increase quantity" disabled={l.qty >= MAX_QTY}>
                          +
                        </button>
                      </div>
                    </div>
                    <div className="cart-line__end">
                      <span className="price">{formatPrice(l.price * l.qty)}</span>
                      <button className="link-btn" onClick={() => remove(l.variantId)}>
                        remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="drawer__foot">
            <div className="cart-sum">
              <span>subtotal</span>
              <span className="price">{formatPrice(subtotal)}</span>
            </div>
            <p className="muted" style={{ fontSize: 13 }}>
              {freeShipping ? "free shipping on each order · " : ""}
              {deliveryText} · cash on delivery
            </p>
            <Link href="/checkout" className="btn btn--block" onClick={() => setOpen(false)}>
              checkout <Arrow />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
