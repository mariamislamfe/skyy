"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import type { WorldId } from "@/lib/worlds";
import { formatPrice } from "@/lib/money";
import { AddButton, type AddPayload } from "@/components/shop/AddButton";
import { Arrow } from "@/components/shop/icons";
import { SeasonAtmosphere } from "@/components/shop/SeasonAtmosphere";
import { useSeason } from "@/components/shop/SeasonProvider";
import { createSilk, dyed, FABRICS, mixFabric, type BottleDraw } from "./silk";
import { createSnow } from "./snow";
import "./atelier.css";

export type StageItem = {
  world: WorldId;
  handle: string;
  title: string;
  tagline: string;
  description: string;
  notes: string[];
  from: number;
  quick: AddPayload | null;
};

const BOTTLE: Record<WorldId, string> = { creme: "/hero/creme.webp", stars: "/hero/stars.webp", sea: "/hero/sea.webp", noel: "/hero/noel.webp" };
const CLOTH: Record<WorldId, string> = { creme: "blush satin", stars: "gold organza", sea: "water silk", noel: "red velvet" };

/* real notes only. x / y / w in bottle-heights from the bottle's centre (x mirrors on upper-left slides), d = depth */
type Note = { src: string; note: string; ar: number; x: number; y: number; w: number; r: number; d: number };
const NOTES: Record<WorldId, Note[]> = {
  creme: [
    { src: "rose", note: "soft roses", ar: 560 / 422, x: -0.42, y: -0.27, w: 0.34, r: -14, d: 1.15 },
    { src: "vanilla", note: "vanilla", ar: 484 / 316, x: 0.4, y: -0.3, w: 0.27, r: 12, d: 0.8 },
    { src: "amber", note: "amber", ar: 517 / 560, x: 0.38, y: 0.36, w: 0.2, r: 8, d: 1.35 },
    { src: "petal", note: "", ar: 216 / 168, x: -0.36, y: 0.12, w: 0.09, r: 40, d: 1.6 },
    { src: "petal", note: "", ar: 216 / 168, x: 0.2, y: -0.52, w: 0.07, r: -70, d: 1.9 },
  ],
  stars: [
    { src: "peony", note: "peony", ar: 411 / 560, x: 0.42, y: -0.12, w: 0.33, r: 16, d: 0.9 },
    { src: "raspberry1", note: "juicy fruits", ar: 296 / 276, x: -0.4, y: 0.27, w: 0.17, r: -12, d: 1.35 },
    { src: "raspberry2", note: "", ar: 1, x: -0.3, y: 0.44, w: 0.12, r: 30, d: 1.7 },
    { src: "amber", note: "amber", ar: 517 / 560, x: -0.38, y: -0.3, w: 0.16, r: -20, d: 1.1 },
  ],
  sea: [
    { src: "lemon0", note: "citrus", ar: 500 / 508, x: -0.42, y: -0.22, w: 0.23, r: -18, d: 1 },
    { src: "lemon1", note: "", ar: 444 / 472, x: 0.38, y: 0.36, w: 0.2, r: 14, d: 1.5 },
    { src: "vanilla", note: "vanilla", ar: 484 / 316, x: 0.4, y: -0.28, w: 0.26, r: 10, d: 0.8 },
  ],
  noel: [
    { src: "cinnamon", note: "spices", ar: 560 / 443, x: -0.42, y: 0.2, w: 0.29, r: -8, d: 1.2 },
    { src: "chestnut0", note: "chestnut", ar: 360 / 332, x: 0.38, y: 0.34, w: 0.16, r: 10, d: 1.5 },
    { src: "chestnut4", note: "", ar: 308 / 300, x: 0.44, y: 0.14, w: 0.11, r: -24, d: 1.1 },
    { src: "vanilla", note: "vanilla", ar: 484 / 316, x: 0.42, y: -0.26, w: 0.25, r: 14, d: 0.8 },
    { src: "anise", note: "", ar: 284 / 156, x: -0.34, y: -0.16, w: 0.12, r: -16, d: 1.7 },
  ],
};

const SIDE = (i: number) => (i % 2 === 0 ? 1 : -1); // 1st bottom-right, 2nd upper-left, …
const slopeOf = (i: number) => (SIDE(Math.max(0, i)) > 0 ? 0.42 : 1.4); // the cloth keeps clear of the words
const STEP = 1.2; // viewport-heights of scroll per fragrance

export function Atelier({ items: all }: { items: StageItem[] }) {
  const n = all.length;
  const root = useRef<HTMLElement>(null);
  const silkRef = useRef<HTMLCanvasElement>(null);
  const snowRef = useRef<HTMLCanvasElement>(null);
  const { season } = useSeason();
  // at christmas noël opens the show
  const xmas = season.id === "christmas";
  const items = useMemo(() => (xmas ? [...all].sort((a, b) => Number(b.world === "noel") - Number(a.world === "noel")) : all), [all, xmas]);
  const lead = items[0];
  const noelAt = items.findIndex((i) => i.world === "noel");
  const accent = season.id === "signature" || season.id === "christmas" ? "" : season.tokens.accent;

  useEffect(() => {
    const el = root.current, cv = silkRef.current;
    if (!el || !cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const all = <T extends HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)];
    const pin = el.querySelector<HTMLElement>(".at-pin")!, hero = el.querySelector<HTMLElement>(".at-hero")!, deer = el.querySelector<HTMLElement>(".at-deer");
    const bottles = all(".at-bottle"), copies = all(".at-copy"), words = all(".at-word"), dots = all<HTMLButtonElement>(".at-dots button");
    const notes = all(".at-note").map((e) => ({ e, i: +e.dataset.i!, c: NOTES[items[+e.dataset.i!].world][+e.dataset.k!], ox: 0, oy: 0, vx: 0, vy: 0, on: 0 }));
    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
    const smooth = (x: number) => x * x * (3 - 2 * x);

    /* the photograph paints first; the fabric is woven once the page has loaded */
    let silk: ReturnType<typeof createSilk> = null, gone = false;
    const weave = () => {
      if (gone) return;
      silk = createSilk(cv, items.map((i) => BOTTLE[i.world]), (i) => {
        bottles[i].dataset.gl = "";
        loop();
      });
      if (!silk) pin.dataset.flat = ""; // no WebGL: the plain photographs take over
      silk?.load(0);
      loop();
    };
    const soon = () => setTimeout(weave, 120);
    if (document.readyState === "complete") soon();
    else addEventListener("load", soon, { once: true });
    const snow = snowRef.current && !reduced && noelAt >= 0 ? createSnow(snowRef.current) : null;
    const fabrics = [accent ? dyed(accent) : FABRICS[items[0].world], ...items.map((i) => FABRICS[i.world])];

    let W = 0, H = 0, mobile = false, bh = 0, anchor = 0.5;
    const measure = () => {
      W = pin.clientWidth;
      H = pin.clientHeight;
      mobile = W < 760;
      bh = mobile ? Math.min(H * 0.45, 440) : Math.min(H * 0.68, 720);
      anchor = mobile ? 0.34 : 0.5;
      pin.style.setProperty("--bh", `${bh}px`);
    };
    const target = () => clamp(-el.getBoundingClientRect().top / (H * STEP), 0, n);

    measure();
    let p = target(), last = 0, raf = 0, clock = 0, wind = 0, shown = 0, slow = 0, onScreen = true;
    let mx = 0, my = 0, tx = 0, ty = 0, push = 0;

    const place = (i: number) => {
      const s = SIDE(i);
      return mobile ? { x: s * W * 0.12, y: s * H * 0.02, r: s * -9, s: 0.88 } : { x: s * W * 0.2, y: s * H * 0.05, r: s * -10, s: 1 };
    };

    /* opening: the whole collection, standing on a rising wave */
    const drop: number[] = items.map((_, i) => (i === 0 || (reduced && items[i].world !== "noel") ? 1 : 0)), lift = items.map(() => 0);
    let over = -1;
    const away = (i: number) => i > 0 && items[i].world === "noel"; // santa's hat only joins the line-up at christmas
    const spare = items.some((_, i) => away(i)) ? 0.5 : 0;
    const line = () => (mobile ? { h: H * 0.285, x0: -W * 0.33, step: W * 0.22, y: H * 0.205, rise: H * 0.008 } : { h: Math.min(H * 0.54, W * 0.34), x0: -W * 0.085, step: W * 0.157, y: H * 0.165, rise: H * 0.012 });
    const stand = (i: number) => {
      const l = line();
      return { x: l.x0 + (i + spare) * l.step, y: l.y - i * l.rise + (i % 2 ? -1 : 1) * H * 0.02, r: [9, -7, 8, -9][i % 4], s: l.h / bh };
    };

    const frame = (now: number) => {
      raf = 0;
      const raw = Math.min(0.1, (now - (last || now - 16)) / 1000), dt = Math.min(0.04, raw);
      last = now;
      const goal = reduced ? Math.round(target()) : target();
      const before = p;
      p = reduced ? goal : p + (goal - p) * (1 - Math.exp(-dt * 8));
      if (Math.abs(goal - p) < 0.0004) p = goal;
      wind += (clamp(Math.abs(p - before) / Math.max(dt, 0.001) / 1.6) - wind) * (1 - Math.exp(-dt * 4));
      clock += dt * (0.8 + wind * 1.8);
      mx += (tx - mx) * (1 - Math.exp(-dt * 6));
      my += (ty - my) * (1 - Math.exp(-dt * 6));
      push *= Math.exp(-dt * 1.5);
      if (silk?.has(0)) shown = Math.min(1, shown + dt / 1.7);

      const heroPose = stand(0);
      items.forEach((_, i) => {
        if (i && !away(i) && (silk ? silk.has(i) && shown > i * 0.12 : "flat" in pin.dataset)) drop[i] = Math.min(1, drop[i] + dt / 1.15);
        lift[i] += ((i === over && p < 0.2 ? 1 : 0) - lift[i]) * (1 - Math.exp(-dt * 7));
      });
      const draw: BottleDraw[] = [];
      const pose: { x: number; y: number }[] = [];
      items.forEach((_, i) => {
        const P = place(i);
        const t = i === 0 && p < 1 ? 0 : p - (i + 1); // −1 below, 0 resting, 1 gone through the top
        let { x, y, r, s } = P;
        let o = 1;
        if (i === 0 && p < 1) {
          const e = ease(p);
          x = heroPose.x + (P.x - heroPose.x) * e;
          y = heroPose.y + (P.y - heroPose.y) * e;
          r = heroPose.r + (P.r - heroPose.r) * e;
          s = heroPose.s + (P.s - heroPose.s) * e;
        } else {
          const k = Math.sign(t) * smooth(clamp(Math.abs(t)));
          x = P.x * (1 - 1.7 * k * k);
          y = P.y - k * H * 1.05;
          r = P.r + k * 26;
          s = P.s * (1 - 0.18 * Math.abs(k));
          o = Math.abs(t) >= 1 ? 0 : 1;
          if (p < 1) {
            /* the others step down from the line-up and wait for their turn below */
            const e = ease(clamp(p * 1.2 - i * 0.05)), h = stand(i), d = (1 - drop[i]) ** 3;
            x = h.x + (x - h.x) * e;
            y = h.y - d * H * 1.2 + (y - h.y) * e;
            r = h.r - d * 40 + (r - h.r) * e;
            s = h.s + (s - h.s) * e;
            o = e < 1 && drop[i] > 0 ? 1 : 0;
          }
        }
        if (lift[i] > 0.001) {
          y -= lift[i] * H * 0.035;
          r *= 1 - lift[i] * 0.7;
          s *= 1 + lift[i] * 0.05;
        }
        y += Math.sin(clock * 0.9 + i) * H * 0.006;
        r += mx * 2.2;
        pose[i] = { x, y };
        const b = bottles[i];
        b.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(${s})`;
        b.style.visibility = o ? "visible" : "hidden";
        if (o) draw.push({ i, x: x / (H / 2), y: -(y + (anchor - 0.5) * H) / (H / 2), h: (bh * s) / (H / 2), rot: (r * Math.PI) / 180, o, top: p < 1 && i % 2 === 1 });
        if (silk && (Math.abs(p - i - 1) < 1.6 || (p < 0.5 && silk.has(0)))) silk.load(i);

        const ct = p - (i + 1), co = 1 - clamp((Math.abs(ct) - 0.16) / 0.24);
        copies[i].style.opacity = String(co);
        copies[i].style.transform = `translate3d(0, ${-ct * 90}px, 0)`;
        copies[i].style.visibility = co < 0.01 ? "hidden" : "visible";
        copies[i].toggleAttribute("data-on", co > 0.5);
        copies[i].inert = co < 0.5;
        words[i].style.opacity = String(co);
        words[i].style.transform = `translate3d(${-SIDE(i) * ct * 0.3 * W + mx * 14}px, -50%, 0)`;
        dots[i]?.toggleAttribute("aria-current", Math.abs(ct) < 0.5);
      });

      pin.style.setProperty("--p", clamp(p / 0.5).toFixed(4));
      hero.style.visibility = p > 0.5 ? "hidden" : "visible";
      hero.inert = p > 0.3;

      /* ingredients: they ride the bottle at their own depth and get out of the hand's way */
      for (const a of notes) {
        const t = p - (a.i + 1), near = Math.abs(t) < 0.75;
        const want = Math.abs(t) < 0.42 ? 1 : 0;
        a.on = reduced ? want : a.on + (want - a.on) * (1 - Math.exp(-dt * (want ? 4.2 - a.c.d : 9)));
        if (!near && a.on < 0.01) {
          a.e.style.visibility = "hidden";
          continue;
        }
        const s = SIDE(a.i), P = pose[a.i], k = +a.e.dataset.k!;
        const fx = Math.sin(clock * 0.7 + k * 2.1) * 7 * a.c.d, fy = Math.cos(clock * 0.6 + k * 1.7) * 10 * a.c.d;
        const X = P.x + a.c.x * s * bh * (1.75 - 0.75 * a.on) + mx * -26 * a.c.d + fx, Y = P.y + a.c.y * bh * (1.5 - 0.5 * a.on) - t * H * 0.4 * a.c.d + my * -16 * a.c.d + fy;
        const dx = X + a.ox - (tx * W) / 2, dy = Y + a.oy + (anchor - 0.5) * H - (ty * H) / 2, r = Math.hypot(dx, dy), R = bh * 0.26;
        const f = r < R && !mobile && !reduced ? ((R - r) / R) * 1500 : 0;
        a.vx += ((dx / (r || 1)) * f - a.ox * 26 - a.vx * 5) * dt;
        a.vy += ((dy / (r || 1)) * f - a.oy * 26 - a.vy * 5) * dt;
        a.ox += a.vx * dt;
        a.oy += a.vy * dt;
        a.e.style.visibility = "visible";
        a.e.style.opacity = String(clamp(a.on * 1.5));
        a.e.style.transform = `translate3d(${X + a.ox}px, ${Y + a.oy}px, 0) translate(-50%, -50%) rotate(${a.c.r * s + (1 - a.on) * 90 * s + Math.sin(clock * 0.5 + k) * 4 + a.ox * 0.15}deg) scale(${0.5 + 0.5 * a.on})`;
      }

      if (deer) {
        const k = clamp((p - noelAt - 0.12) / 0.8);
        deer.style.visibility = k > 0 && k < 1 && !reduced ? "visible" : "hidden";
        deer.style.transform = `translate3d(${(-0.95 + k * 2.1) * W}px, ${-Math.sin(k * Math.PI) * H * 0.12}px, 0) rotate(${(0.5 - k) * 9}deg)`;
      }
      snow?.frame(dt, clamp(1 - (Math.abs(p - (noelAt + 0.5)) - 0.6) / 0.4));

      if (silk) {
        const seg = Math.min(n - 1, Math.floor(p)), f = p - seg; // seg 0: hero → first fragrance
        const e = smooth(clamp((f - 0.15) / 0.7));
        const from = seg === 0 ? heroPose : place(seg - 1), to = place(seg);
        const swell = seg === 0 ? Math.sin(Math.PI * f) ** 2 * 0.12 : Math.sin(Math.PI * f) ** 4;
        const ax = from.x + (to.x - from.x) * e, ay = from.y + (to.y - from.y) * e;
        const drape = seg === 0 ? 0 : 1, l = line(), m = 1 - smooth(clamp(p / 0.7));
        const bs = from.s + (to.s - from.s) * e;
        const cloth = mixFabric(fabrics[seg], fabrics[seg + 1], e);
        silk.draw({
          time: clock,
          fabric: { ...cloth, width: cloth.width * (mobile ? 0.62 : 1) },
          seed: (seg + e) * 1.9,
          bx: ax / (H / 2),
          by: -(ay + (anchor - 0.5) * H + bh * bs * (mobile ? 0.19 : 0.27)) / (H / 2),
          radius: ((bh * bs) / H) * 0.5,
          slope: mobile ? 0.12 : slopeOf(seg - 1) + (slopeOf(seg) - slopeOf(seg - 1)) * e,
          wrap: 1 - drape * Math.sin(Math.PI * f) ** 2,
          swell,
          narrow: mobile ? 0.1 : 0.125,
          wind,
          reveal: 1 - (1 - shown) ** 3,
          px: tx * (W / H),
          py: -ty,
          push,
          weave: {
            m,
            x0: (l.x0 + spare * l.step) / (H / 2),
            step: l.step / (H / 2),
            y: -(l.y + (anchor - 0.5) * H + l.h * 0.27) / (H / 2),
            slope: l.rise / l.step,
            width: mobile ? 0.085 : 0.15,
            fabrics: items.map((it) => mixFabric(accent ? fabrics[0] : FABRICS[it.world], cloth, 1 - m)),
          },
          bottles: draw,
        });
        /* if the machine can't keep up, give it fewer pixels */
        if (raw > 0.03 && shown >= 1) slow++;
        else slow = Math.max(0, slow - 0.5);
        if (slow > 40) {
          slow = 0;
          silk.ease();
        }
      }
      if (!reduced) loop();
    };
    const loop = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      last = 0;
      loop();
    };

    if (reduced) {
      shown = 1;
      pin.dataset.calm = "";
    }
    loop();
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) wake();
    });
    io.observe(el);
    let lx = 0, ly = 0;
    const move = (e: PointerEvent) => {
      const r = pin.getBoundingClientRect();
      tx = ((e.clientX - r.left) / W) * 2 - 1;
      ty = ((e.clientY - r.top) / H) * 2 - 1;
      push = Math.min(1, push + Math.hypot(e.clientX - lx, e.clientY - ly) / 260);
      lx = e.clientX;
      ly = e.clientY;
      over = p < 0.2 && e.pointerType === "mouse" ? hit(e) : -1;
      pin.style.cursor = over >= 0 ? "pointer" : "";
    };
    const hit = (e: MouseEvent) => {
      const r = pin.getBoundingClientRect(), l = line();
      const X = e.clientX - r.left - W / 2, Y = e.clientY - r.top - anchor * H;
      return items.findIndex((_, i) => !away(i) && Math.abs(X - stand(i).x) < l.h * 0.2 && Math.abs(Y - stand(i).y) < l.h * 0.5);
    };
    /* pick a bottle from the line-up and go to its scene */
    const pick = (e: MouseEvent) => {
      if (p > 0.2 || (e.target as Element).closest("a, button")) return;
      const i = hit(e);
      if (i >= 0) dots[i]?.click();
    };
    pin.addEventListener("click", pick);
    const tap = () => (push = 1);
    const size = () => {
      measure();
      silk?.resize();
      snow?.resize();
      loop();
    };
    if (!reduced) {
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", tap, { passive: true });
    }
    const ro = new ResizeObserver(size);
    ro.observe(pin);
    addEventListener("scroll", loop, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      removeEventListener("load", soon);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", loop);
      document.removeEventListener("visibilitychange", wake);
      pin.removeEventListener("click", pick);
      pin.style.cursor = "";
      pin.removeEventListener("pointermove", move);
      pin.removeEventListener("pointerdown", tap);
      silk?.destroy();
      bottles.forEach((b) => delete b.dataset.gl);
    };
  }, [items, n, noelAt, accent]);

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (i + 1) * STEP * innerHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section ref={root} className="atelier" style={{ height: `${(n * STEP + 1) * 100}svh` }} aria-label="the SKKY fragrances">
      {Array.from({ length: n + 1 }, (_, i) => (
        <span key={i} className="at-snap" style={{ top: `${i * STEP * 100}svh` }} aria-hidden="true" />
      ))}
      <div className="at-pin">
        <SeasonAtmosphere />

        <header className="at-hero" data-dressed={accent ? "" : undefined}>
          <p className="at-hero__pre">SKKY isn’t just a fragrance.</p>
          <p className="at-foot__cue">
            touch the fabric · pick a bottle <Arrow />
          </p>
          <h1 className="at-hero__title display">
            <span className="at-line">
              <span>it’s a fashion</span>
            </span>
            <span className="at-line">
              <span>piece.</span>
            </span>
          </h1>
        </header>

        {items.map((it) => (
          <p key={it.world} className="at-word display" data-world={it.world} aria-hidden="true">
            {it.title}
          </p>
        ))}

        <div className="at-still">
          {items.map((it, i) => (
            <div key={it.world} className="at-bottle">
              <Image src={BOTTLE[it.world]} alt={`${it.title} bottle`} width={620} height={1400} unoptimized priority={i === 0} fetchPriority={i === 0 ? "high" : undefined} loading={i === 0 ? undefined : "lazy"} />
            </div>
          ))}
        </div>
        <canvas ref={silkRef} className="at-silk" aria-hidden="true" />

        <div className="at-notes" aria-hidden="true">
          {items.map((it, i) =>
            NOTES[it.world].map((c, k) => (
              <span key={`${it.world}${k}`} className="at-note" data-i={i} data-k={k} style={{ width: `calc(var(--bh) * ${c.w})`, aspectRatio: c.ar }}>
                <Image src={`/hero/scent/${c.src}.webp`} alt="" width={560} height={Math.round(560 / c.ar)} sizes="(max-width: 760px) 34vw, 20vw" quality={85} loading="lazy" />
              </span>
            )),
          )}
        </div>
        <canvas ref={snowRef} className="at-snow" aria-hidden="true" />

        <div className="at-foot">
          <div>
            {season.greeting.en && <p className="label">{season.greeting.en}</p>}
            <p className="at-foot__lead">
              {lead.title},
              {accent ? <br /> : " "}
              dressed in {accent ? "the season’s silk" : CLOTH[lead.world]}.
            </p>
            <div className="at-foot__cta">
              {lead.quick && <AddButton item={lead.quick} className="btn" label="add to bag" />}
              <Link href="/collections/fragrance" className="st-link">
                all fragrances
              </Link>
            </div>
          </div>
        </div>

        {items.map((it, i) => (
          <div key={it.world} className="at-copy" data-side={SIDE(i) > 0 ? "br" : "tl"}>
            <p className="label at-copy__n">
              <span dir="ltr">
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>{" "}
              · worn in {CLOTH[it.world]}
            </p>
            <h2 className="display at-copy__name">
              <Link href={`/products/${it.handle}`}>{it.title}</Link>
            </h2>
            <p className="at-copy__tag">{it.tagline}</p>
            {it.notes.length > 0 && <p className="at-copy__notes">{it.notes.slice(0, 7).join(", ")}</p>}
            <div className="at-copy__cta">
              {it.quick && <AddButton item={it.quick} className="btn" label="add to bag" />}
              <Link href={`/products/${it.handle}`} className="st-link">
                explore · from&nbsp;<span dir="ltr">{formatPrice(it.from)}</span>
              </Link>
            </div>
          </div>
        ))}

        {noelAt >= 0 && (
          <div className="at-deer" aria-hidden="true">
            <Image src="/hero/noel/sleigh.webp" alt="" width={1200} height={317} sizes="60vw" loading="lazy" />
          </div>
        )}

        <nav className="at-dots" aria-label="fragrances">
          {items.map((it, i) => (
            <button key={it.world} type="button" onClick={() => jump(i)} aria-label={it.title} data-world={it.world}>
              <span />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
