"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddButton } from "@/components/shop/AddButton";
import type { StageItem } from "./Atelier";
import "./mix.css";

const CUTS = [0, 0.272, 0.626, 1]; // cap · shoulders · base, as fractions of the photograph
const REST = [0, 1, 2]; // three different scents until somebody plays

/*
 * Which one are you today? The bottle is cut in three reels. Pull the lever and they land on one scent,
 * or slide each reel by hand until the bottle is whole. Nothing runs while the reels stand still.
 */
export function Mix({ items }: { items: StageItem[] }) {
  const n = items.length;
  const root = useRef<HTMLElement>(null);
  const pull = useRef<() => void>(() => {});
  const [won, setWon] = useState(-1);
  const [busy, setBusy] = useState(false);
  const found = items[won];

  useEffect(() => {
    const el = root.current;
    if (!el || n < 2) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reels = [...el.querySelectorAll<HTMLElement>(".mix__reel")], rows = reels.map((r) => r.firstElementChild as HTMLElement);
    const pos = REST.map((r) => r % n); // in bottles
    const turns: { from: number; to: number; t: number; time: number }[] = [];
    let raf = 0, last = 0, wide = 1, picked = -1;
    const mod = (x: number) => ((x % n) + n) % n;
    const show = () => rows.forEach((r, i) => (r.style.transform = `translate3d(${-(mod(pos[i]) + n) * wide}px, 0, 0)`));
    const measure = () => {
      wide = (rows[0].firstElementChild as HTMLElement).getBoundingClientRect().width;
      show();
    };
    const settle = () => {
      const at = pos.map((p) => Math.round(mod(p)) % n), same = at.every((a) => a === at[0]);
      setWon(same ? at[0] : -1);
      setBusy(false);
      if (same) picked = at[0];
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
      last = now;
      let moving = false;
      turns.forEach((m, i) => {
        if (!m || m.t >= 1) return;
        m.t = Math.min(1, m.t + dt / m.time);
        const u = 1 - m.t, k = 1 - u ** 4 * (1 + 0.35 * m.t * 4 * u); // long run, soft landing
        pos[i] = m.t >= 1 ? m.to : m.from + (m.to - m.from) * k;
        if (m.t < 1) moving = true;
      });
      show();
      if (moving) raf = requestAnimationFrame(frame);
      else {
        last = 0;
        settle();
      }
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const go = (to: number[], loops: number, time: number) => {
      setWon(-1);
      setBusy(true);
      to.forEach((x, i) => {
        const dir = i === 1 ? -1 : 1, from = mod(pos[i]);
        turns[i] = { from, to: dir > 0 ? x + n * (loops + i) : x - n * (loops + 1), t: 0, time: calm ? 0.01 : time + i * 0.45 };
        pos[i] = from;
      });
      run();
    };
    pull.current = () => {
      if (raf) return;
      let pick = Math.floor(Math.random() * n);
      if (pick === picked) pick = (pick + 1) % n; // never the same answer twice in a row
      go([pick, pick, pick], 3, 1.3);
    };

    /* each reel can be slid by hand */
    const off = reels.map((r, i) => {
      let x = 0, start = 0, held = false;
      const down = (e: PointerEvent) => {
        if (raf) return;
        held = true;
        x = e.clientX;
        start = pos[i];
        r.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!held) return;
        pos[i] = start - (e.clientX - x) / wide;
        show();
      };
      const up = () => {
        if (!held) return;
        held = false;
        if (Math.abs(pos[i] - start) < 0.02) {
          pos[i] = start;
          return show();
        }
        setBusy(true);
        const d = pos[i] - start, to = Math.abs(d) > 0.15 ? (d > 0 ? Math.ceil(pos[i]) : Math.floor(pos[i])) : Math.round(start);
        turns.length = 0;
        turns[i] = { from: pos[i], to, t: 0, time: calm ? 0.01 : 0.55 };
        run();
      };
      r.addEventListener("pointerdown", down);
      r.addEventListener("pointermove", move);
      r.addEventListener("pointerup", up);
      r.addEventListener("pointercancel", up);
      return () => {
        r.removeEventListener("pointerdown", down);
        r.removeEventListener("pointermove", move);
        r.removeEventListener("pointerup", up);
        r.removeEventListener("pointercancel", up);
      };
    });

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    /* the reels roll in once, and stop on a bottle that does not exist */
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!calm && picked < 0 && !raf) go(REST.map((x) => x % n), 1, 1.1);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      off.forEach((f) => f());
    };
  }, [n]);

  if (n < 2) return null;
  return (
    <section ref={root} className="mix" data-world={found?.world} data-whole={found ? "" : undefined} aria-labelledby="mix-title">
      <h2 id="mix-title" className="display mix__title wrap">
        which one are <em>you today?</em>
      </h2>
      <div className="mix__stage">
        {CUTS.slice(0, 3).map((a, k) => (
          <div key={k} className="mix__reel" style={{ "--a": a, "--z": CUTS[k + 1] - a } as React.CSSProperties} aria-hidden="true">
            <div className="mix__row">
              {Array.from({ length: n * 3 + 2 }, (_, i) => (
                <span key={i} className="mix__cell">
                  <Image src={`/hero/${items[i % n].world}.webp`} alt="" width={620} height={1400} unoptimized draggable={false} loading="lazy" />
                </span>
              ))}
            </div>
          </div>
        ))}
        <button type="button" className="mix__lever" onClick={() => pull.current()} disabled={busy} data-busy={busy || undefined}>
          <span className="mix__stem">
            <i />
          </span>
          {found ? "again" : "pull"}
        </button>
      </div>
      <div className="mix__answer wrap" aria-live="polite">
        {found ? (
          <>
            <p className="display mix__name">
              you’re <Link href={`/products/${found.handle}`}>{found.title}</Link>
            </p>
            <p className="mix__tag">{found.tagline}</p>
            {found.quick && <AddButton key={found.world} item={found.quick} className="btn" label="add to bag" />}
          </>
        ) : (
          <p className="mix__tag">{busy ? "…" : "pull the lever, or slide the pieces until they match."}</p>
        )}
      </div>
    </section>
  );
}
