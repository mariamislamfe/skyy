"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AddButton, type AddPayload } from "@/components/shop/AddButton";
import "./rail.css";

export type RailSet = {
  id: number;
  handle: string;
  title: string;
  pieces: { src: string; label: string; h: number; ar: number }[];
  price: string;
  compareAt: string | null;
  item: AddPayload;
};

/*
 * The sets hang on a wardrobe rail like outfits. Every bottle is a pendulum: scrolling moves the
 * rail, a hand brushing past swings them, and they knock and settle. The loop sleeps once all is still.
 */
export function Rail({ sets }: { sets: RailSet[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bobs = [...el.querySelectorAll<HTMLElement>(".hang__bob")].map((e, i) => ({ e, a: 0, v: 0, k: 26 + (i % 3) * 5 }));
    let raf = 0, last = 0, on = false, sy = scrollY, lx = 0;
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - (last || now - 16)) / 1000);
      last = now;
      let energy = 0;
      bobs.forEach((b, i) => {
        b.v += (-b.k * b.a - 1.15 * b.v) * dt;
        b.a += b.v * dt;
        // two bottles of one set touch before they cross
        if (i % 2 === 1) {
          const l = bobs[i - 1], gap = b.a - l.a;
          if (gap > 0.07) {
            const m = (gap - 0.07) / 2, v = b.v;
            b.a -= m;
            l.a += m;
            b.v = l.v * 0.7;
            l.v = v * 0.7;
          }
        }
        energy += Math.abs(b.a) + Math.abs(b.v) * 0.2;
      });
      bobs.forEach((b) => (b.e.style.transform = `rotate(${b.a.toFixed(4)}rad)`));
      raf = energy > 0.004 && on ? requestAnimationFrame(step) : 0;
      if (!raf) last = 0;
    };
    const wake = () => {
      if (!raf && on) raf = requestAnimationFrame(step);
    };
    const scroll = () => {
      const d = Math.max(-90, Math.min(90, scrollY - sy));
      sy = scrollY;
      if (!on) return;
      bobs.forEach((b, i) => (b.v += d * 0.0022 * (i % 2 ? 1 : 0.75)));
      wake();
    };
    const move = (e: PointerEvent) => {
      const d = Math.max(-40, Math.min(40, e.clientX - lx));
      lx = e.clientX;
      if (e.pointerType !== "mouse") return;
      bobs.forEach((b) => {
        const r = b.e.getBoundingClientRect();
        if (e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top && e.clientY < r.bottom) b.v += -d * 0.022;
      });
      wake();
    };
    const io = new IntersectionObserver(([e]) => {
      const first = !on && e.isIntersecting;
      on = e.isIntersecting;
      if (first) bobs.forEach((b, i) => (b.v += 0.9 + (i % 4) * 0.12));
      wake();
    });
    io.observe(el);
    const row = el.querySelector(".rail__row")!;
    let rx = 0;
    const slide = () => {
      const d = row.scrollLeft - rx;
      rx = row.scrollLeft;
      bobs.forEach((b) => (b.v += Math.max(-60, Math.min(60, d)) * 0.004));
      wake();
    };
    addEventListener("scroll", scroll, { passive: true });
    row.addEventListener("scroll", slide, { passive: true });
    el.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", scroll);
      row.removeEventListener("scroll", slide);
      el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section ref={root} className="rail" aria-labelledby="sets-title">
      <h2 id="sets-title" className="display rail__title wrap">
        some days need <em>two outfits.</em>
      </h2>
      <div className="rail__row" tabIndex={0} role="group" aria-label="bundles">
        {sets.map((b) => (
          <article key={b.id} className="hang">
            <Link href={`/products/${b.handle}`} className="hang__still" aria-label={`${b.title}, see the set`}>
              {b.pieces.map((pc, k) => (
                <span key={k} className="hang__bob" data-k={k} style={{ "--h": pc.h, "--ar": pc.ar } as React.CSSProperties}>
                  <i className="hang__tape" />
                  <Image src={pc.src} alt="" width={Math.round(1000 * pc.ar)} height={1000} sizes="(max-width: 760px) 34vw, 13vw" quality={85} loading="lazy" />
                </span>
              ))}
            </Link>
            <h3 className="display hang__name">
              <Link href={`/products/${b.handle}`}>{b.title}</Link>
            </h3>
            <ul className="hang__list">
              {b.pieces.map((pc) => (
                <li key={pc.label}>{pc.label}</li>
              ))}
            </ul>
            <p className="hang__price">
              <span dir="ltr">{b.price}</span>
              {b.compareAt && (
                <s dir="ltr" aria-label={`was ${b.compareAt}`}>
                  {b.compareAt}
                </s>
              )}
            </p>
            <AddButton item={b.item} className="btn btn--sm" label="add the set" />
          </article>
        ))}
      </div>
    </section>
  );
}
