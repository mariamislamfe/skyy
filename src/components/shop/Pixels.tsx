"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { flushPixelQueue, trackPageView } from "@/lib/track";

/** Loads Meta's fbevents.js and TikTok's pixel only when IDs are set, after the page is interactive. */
export function Pixels({ meta, tiktok }: { meta: string[]; tiktok: string[] }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current || (meta.length === 0 && tiktok.length === 0)) return;
    // dashboard previews (iframe or ?season=) must not count as visits
    let previewing = false;
    try {
      previewing = window.self !== window.top || new URLSearchParams(location.search).has("season") || !!sessionStorage.getItem("skky_season_preview");
    } catch {
      previewing = true;
    }
    if (previewing) return;
    loaded.current = true;
    window.__skkyPixels = { meta: meta.length > 0, tiktok: tiktok.length > 0 };

    const boot = () => {
      if (meta.length) {
        /* eslint-disable */
        // official Meta Pixel stub
        (function (f: any, b: Document, e: string, v: string) {
          if (f.fbq) return;
          const n: any = (f.fbq = function (...args: unknown[]) {
            n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args);
          });
          if (!f._fbq) f._fbq = n;
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          const t = b.createElement(e) as HTMLScriptElement;
          t.async = true;
          t.src = v;
          b.head.appendChild(t);
        })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
        /* eslint-enable */
        for (const id of meta) window.fbq!("init", id);
      }
      if (tiktok.length) {
        /* eslint-disable */
        // official TikTok Pixel stub
        (function (w: any, d: Document, t: string) {
          w.TiktokAnalyticsObject = t;
          const ttq: any = (w[t] = w[t] || []);
          ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
          ttq.setAndDefer = function (o: any, m: string) {
            o[m] = function (...a: unknown[]) {
              o.push([m, ...a]);
            };
          };
          for (const m of ttq.methods) ttq.setAndDefer(ttq, m);
          ttq.instance = function (id: string) {
            const e = ttq._i[id] || [];
            for (const m of ttq.methods) ttq.setAndDefer(e, m);
            return e;
          };
          ttq.load = function (id: string, n?: object) {
            const u = "https://analytics.tiktok.com/i18n/pixel/events.js";
            ttq._i = ttq._i || {};
            ttq._i[id] = [];
            ttq._i[id]._u = u;
            ttq._t = ttq._t || {};
            ttq._t[id] = +new Date();
            ttq._o = ttq._o || {};
            ttq._o[id] = n || {};
            const s = d.createElement("script");
            s.async = true;
            s.src = u + "?sdkid=" + id + "&lib=" + t;
            d.head.appendChild(s);
          };
        })(window, document, "ttq");
        /* eslint-enable */
        for (const id of tiktok) (window.ttq as unknown as { load: (id: string) => void }).load(id);
      }
      window.__skkyPixels!.ready = true;
      trackPageView();
      flushPixelQueue();
    };

    const idle = (cb: () => void) =>
      "requestIdleCallback" in window ? window.requestIdleCallback(cb, { timeout: 3000 }) : setTimeout(cb, 1500);
    if (document.readyState === "complete") idle(boot);
    else window.addEventListener("load", () => idle(boot), { once: true });
  }, [meta, tiktok]);

  // page view on every client-side route change (the first one is sent by boot)
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    trackPageView();
  }, [pathname, search]);

  return null;
}
