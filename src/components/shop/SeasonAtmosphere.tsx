"use client";
import { useEffect, useRef } from "react";
import { useSeason } from "./SeasonProvider";
import type { Particles } from "@/lib/seasons/presets";

/**
 * Seasonal ornament + ambient particles for the top of the page. The canvas only animates while
 * it is on screen and the tab is visible; reduced-motion users get the static ornament only.
 */
export function SeasonAtmosphere() {
  const { season } = useSeason();
  return (
    <div className="atmos" aria-hidden="true">
      {season.showParticles && season.particles !== "none" && season.particles !== "snow" && (
        <ParticleCanvas key={season.id} kind={season.particles} accent={season.tokens.accent} ink={season.tokens.btnBg} />
      )}
      {season.showOrnament && <Ornament kind={season.ornament} accent={season.tokens.accent} ink={season.tokens.btnBg} />}
    </div>
  );
}

function Ornament({ kind, accent, ink }: { kind: string; accent: string; ink: string }) {
  switch (kind) {
    case "lanterns":
      return (
        <div className="orn orn--hang">
          {[
            { x: "6%", len: 70, s: 1 },
            { x: "13%", len: 120, s: 0.75 },
            { x: "88%", len: 95, s: 0.9 },
            { x: "94%", len: 50, s: 0.65 },
          ].map((l, i) => (
            <div key={i} className="orn__swing" style={{ insetInlineStart: l.x, animationDelay: `${i * -1.3}s` }}>
              <span className="orn__string" style={{ height: l.len, background: accent }} />
              <svg width={44 * l.s} height={86 * l.s} viewBox="0 0 44 86" fill="none">
                <path d="M22 0v6" stroke={accent} strokeWidth="1.5" />
                <path d="M14 6h16l-3 8H17l-3-8Z" fill={accent} />
                <path d="M12 14h20l6 16-6 30H12L6 30l6-16Z" fill={ink} stroke={accent} strokeWidth="1.5" />
                <path d="M22 14v46M12 30h20M9 30l5 30M35 30l-5 30" stroke={accent} strokeWidth="1" opacity=".7" />
                <ellipse cx="22" cy="38" rx="6" ry="9" fill={accent} opacity=".85" className="orn__glow" />
                <path d="M12 60h20l-4 8H16l-4-8Z" fill={accent} />
                <path d="M22 68v12" stroke={accent} strokeWidth="1.5" />
                <circle cx="22" cy="82" r="3" fill={accent} />
              </svg>
            </div>
          ))}
          <svg className="orn__moon" width="54" height="54" viewBox="0 0 54 54">
            <path d="M36 6a22 22 0 1 0 12 34A18 18 0 1 1 36 6Z" fill={accent} />
          </svg>
        </div>
      );
    case "bunting":
      return (
        <svg className="orn orn--line" viewBox="0 0 1200 70" preserveAspectRatio="none">
          <path d="M0 6 Q600 46 1200 6" stroke={ink} strokeWidth="1.5" fill="none" />
          {Array.from({ length: 24 }, (_, i) => {
            const x = 25 + i * 48;
            const t = x / 1200;
            const y = 6 + 80 * t * (1 - t); // on the quadratic curve
            const colors = [accent, "#F2C14E", "#3BA776", "#5B8DEF", ink];
            return <path key={i} d={`M${x - 16} ${y} L${x + 16} ${y} L${x} ${y + 26} Z`} fill={colors[i % colors.length]} className="orn__flag" style={{ animationDelay: `${i * 0.12}s` }} />;
          })}
        </svg>
      );
    case "lights":
      return (
        <svg className="orn orn--line" viewBox="0 0 1200 60" preserveAspectRatio="none">
          <path d="M0 8 Q300 40 600 10 T1200 8" stroke="#2b2b2b" strokeWidth="1.4" fill="none" />
          {Array.from({ length: 30 }, (_, i) => {
            const x = 20 + i * 40;
            const t = (x % 600) / 600;
            const y = x < 600 ? (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 40 + t * t * 10 : (1 - t) ** 2 * 10 + 2 * (1 - t) * t * -20 + t * t * 8;
            const colors = [accent, "#F6C343", "#2F9E6E", "#FFFFFF"];
            return (
              <g key={i} className="orn__bulb" style={{ animationDelay: `${(i % 5) * 0.4}s` }}>
                <rect x={x - 2} y={y - 4} width="4" height="5" fill="#2b2b2b" />
                <ellipse cx={x} cy={y + 6} rx="4.5" ry="7" fill={colors[i % colors.length]} />
              </g>
            );
          })}
        </svg>
      );
    case "geometric":
      return (
        <svg className="orn orn--band" viewBox="0 0 1200 30" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="g8" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M15 2l3.8 9.2L28 15l-9.2 3.8L15 28l-3.8-9.2L2 15l9.2-3.8Z" fill="none" stroke={accent} strokeWidth="1" />
              <rect x="10.5" y="10.5" width="9" height="9" transform="rotate(45 15 15)" fill="none" stroke={accent} strokeWidth=".8" />
            </pattern>
          </defs>
          <rect width="1200" height="30" fill="url(#g8)" opacity=".9" />
        </svg>
      );
    case "eggs":
      return (
        <div className="orn orn--hang">
          {[
            { x: "5%", len: 60, c: "#F6D365", p: "#3BA776" },
            { x: "11%", len: 105, c: "#9ED9F5", p: "#E85D75" },
            { x: "89%", len: 80, c: "#F7A8C4", p: "#5B8DEF" },
            { x: "95%", len: 40, c: "#B5E48C", p: "#F28C28" },
          ].map((e, i) => (
            <div key={i} className="orn__swing" style={{ insetInlineStart: e.x, animationDelay: `${i * -1.1}s` }}>
              <span className="orn__string" style={{ height: e.len, background: ink }} />
              <svg width="38" height="48" viewBox="0 0 38 48">
                <path d="M19 1C9 1 2 18 2 29a17 17 0 0 0 34 0C36 18 29 1 19 1Z" fill={e.c} />
                <path d="M3 26q8-6 16 0t16 0" stroke={e.p} strokeWidth="2.5" fill="none" />
                <path d="M4 34q7 5 15 0t15 0" stroke="#fff" strokeWidth="2" fill="none" />
                <circle cx="19" cy="15" r="2.5" fill={e.p} />
              </svg>
            </div>
          ))}
        </div>
      );
    case "bats":
      return (
        <div className="orn orn--fly">
          {[0, 1, 2].map((i) => (
            <svg key={i} className="orn__bat" style={{ animationDelay: `${i * -4}s`, top: `${18 + i * 22}%` }} width="46" height="22" viewBox="0 0 46 22">
              <path d="M23 8c2-4 4-4 4-4l1 4c4-3 10-4 18-1-4 2-7 5-8 10-3-3-6-3-9 0-2-2-4-3-6-3s-4 1-6 3c-3-3-6-3-9 0-1-5-4-8-8-10 8-3 14-2 18 1l1-4s2 0 4 4Z" fill={ink} />
            </svg>
          ))}
        </div>
      );
    case "hearts":
      return (
        <div className="orn orn--hang">
          {[
            { x: "7%", len: 80 },
            { x: "12%", len: 40 },
            { x: "90%", len: 100 },
          ].map((h, i) => (
            <div key={i} className="orn__swing" style={{ insetInlineStart: h.x, animationDelay: `${i * -1.4}s` }}>
              <span className="orn__string" style={{ height: h.len, background: accent }} />
              <svg width="34" height="30" viewBox="0 0 34 30">
                <path d="M17 29S1 19 1 9a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 10-16 20-16 20Z" fill={accent} />
              </svg>
            </div>
          ))}
        </div>
      );
    case "sparkle":
      return (
        <div className="orn orn--fly">
          {[
            { x: "8%", y: "20%", s: 26 },
            { x: "16%", y: "60%", s: 14 },
            { x: "86%", y: "30%", s: 22 },
            { x: "92%", y: "70%", s: 12 },
          ].map((p, i) => (
            <svg key={i} className="orn__twinkle" style={{ insetInlineStart: p.x, top: p.y, animationDelay: `${i * 0.6}s` }} width={p.s} height={p.s} viewBox="0 0 24 24">
              <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill={accent} />
            </svg>
          ))}
        </div>
      );
    default:
      return null;
  }
}

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; spin: number; rot: number; c: string; t: number };

function ParticleCanvas({ kind, accent, ink }: { kind: Particles; accent: string; ink: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0,
      h = 0,
      raf = 0,
      visible = true,
      last = performance.now();
    const palette =
      kind === "confetti"
        ? [accent, "#F2C14E", "#3BA776", "#5B8DEF", "#FFFFFF"]
        : kind === "petals"
          ? ["#F7C6D9", "#FBE3EC", "#E9D5FF", accent]
          : kind === "snow"
            ? ["#FFFFFF"]
            : [accent];
    const count = Math.round((window.innerWidth < 700 ? 16 : 34) * (kind === "stars" || kind === "sparkles" ? 1.4 : 1));
    let ps: P[] = [];

    const spawn = (anywhere: boolean): P => {
      const up = kind === "hearts";
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : up ? h + 20 : -20,
        vx: (Math.random() - 0.5) * (kind === "bats" ? 0 : 12),
        vy: kind === "stars" || kind === "sparkles" ? 0 : up ? -(14 + Math.random() * 18) : 16 + Math.random() * 30,
        r: kind === "snow" ? 1.5 + Math.random() * 2.8 : kind === "stars" ? 0.8 + Math.random() * 1.6 : 4 + Math.random() * 5,
        a: Math.random(),
        spin: (Math.random() - 0.5) * 3,
        rot: Math.random() * 6.28,
        c: palette[Math.floor(Math.random() * palette.length)],
        t: Math.random() * 10,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = Array.from({ length: count }, () => spawn(true));
    };

    const heart = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * 0.3);
      ctx.bezierCurveTo(x - s / 2, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s / 2, y + s * 0.6, x + s / 2, y + s * 0.3);
      ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * 0.3);
      ctx.fill();
    };
    const star4 = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.quadraticCurveTo(x, y, x + s, y);
      ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y);
      ctx.quadraticCurveTo(x, y, x, y - s);
      ctx.fill();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.t += dt;
        p.rot += p.spin * dt;
        if (kind === "stars" || kind === "sparkles") {
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(p.t * 0.9 + p.a * 6));
          ctx.globalAlpha = tw;
          ctx.fillStyle = p.c;
          if (kind === "stars") {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 6.28);
            ctx.fill();
          } else star4(p.x, p.y, p.r * 0.9);
          continue;
        }
        p.x += (p.vx + Math.sin(p.t * 1.3 + p.a * 5) * 14) * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = kind === "snow" ? 0.9 : 0.85;
        ctx.fillStyle = p.c;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (kind === "snow") {
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, 6.28);
          ctx.fill();
        } else if (kind === "confetti") ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2.2);
        else if (kind === "petals") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r / 2.2, 0, 0, 6.28);
          ctx.fill();
        } else if (kind === "hearts") heart(0, 0, p.r * 1.6);
        else if (kind === "bats") {
          ctx.fillStyle = ink;
          const flap = Math.sin(p.t * 10) * 0.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-p.r, -p.r * flap, -p.r * 2, 0);
          ctx.quadraticCurveTo(-p.r, p.r * 0.3, 0, p.r * 0.4);
          ctx.quadraticCurveTo(p.r, p.r * 0.3, p.r * 2, 0);
          ctx.quadraticCurveTo(p.r, -p.r * flap, 0, 0);
          ctx.fill();
        }
        ctx.restore();
        if (p.y > h + 30 || p.y < -40 || p.x < -40 || p.x > w + 40) ps[i] = spawn(false);
      }
      ctx.globalAlpha = 1;
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    resize();
    io.observe(canvas);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, [kind, accent, ink]);

  return <canvas ref={ref} className="atmos__canvas" />;
}
