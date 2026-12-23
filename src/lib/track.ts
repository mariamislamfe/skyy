"use client";
/**
 * Meta Pixel + TikTok Pixel event helpers. Scripts are injected by <Pixels/> after the page
 * is interactive; events fired before that are queued by the official stubs (fbq / ttq).
 */
type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[] };
type Ttq = { page: () => void; track: (e: string, d?: object, o?: object) => void };

declare global {
  interface Window {
    fbq?: Fbq;
    ttq?: Ttq;
    __skkyPixels?: { meta: boolean; tiktok: boolean; ready?: boolean };
    __skkyQueue?: (() => void)[];
  }
}

export type TrackItem = { id: string; name: string; price: number; qty: number };

function both(meta: () => void, tiktok: () => void) {
  const run = () => {
    try {
      if (window.__skkyPixels?.meta && window.fbq) meta();
    } catch {}
    try {
      if (window.__skkyPixels?.tiktok && window.ttq) tiktok();
    } catch {}
  };
  // until <Pixels/> has installed the stubs, hold events instead of dropping them
  if (window.__skkyPixels?.ready) run();
  else (window.__skkyQueue ??= []).push(run);
}

/** Called by <Pixels/> once the stubs exist: sends everything that happened before. */
export function flushPixelQueue() {
  const q = window.__skkyQueue ?? [];
  window.__skkyQueue = [];
  for (const run of q) run();
}

export function trackPageView() {
  both(
    () => window.fbq!("track", "PageView"),
    () => window.ttq!.page()
  );
}

export function trackAddToCart(item: TrackItem) {
  const value = (item.price * item.qty) / 100;
  both(
    () =>
      window.fbq!("track", "AddToCart", {
        content_ids: [item.id],
        content_name: item.name,
        content_type: "product",
        value,
        currency: "EGP",
      }),
    () =>
      window.ttq!.track("AddToCart", {
        contents: [{ content_id: item.id, content_name: item.name, quantity: item.qty, price: item.price / 100 }],
        content_type: "product",
        value,
        currency: "EGP",
      })
  );
}

export function trackInitiateCheckout(items: TrackItem[], total: number) {
  both(
    () =>
      window.fbq!("track", "InitiateCheckout", {
        content_ids: items.map((i) => i.id),
        num_items: items.reduce((n, i) => n + i.qty, 0),
        value: total / 100,
        currency: "EGP",
      }),
    () =>
      window.ttq!.track("InitiateCheckout", {
        contents: items.map((i) => ({ content_id: i.id, content_name: i.name, quantity: i.qty, price: i.price / 100 })),
        value: total / 100,
        currency: "EGP",
      })
  );
}

/** Fires once per order: remembered in localStorage so a reload doesn't double-count. */
export function trackPurchaseOnce(orderNumber: string, items: TrackItem[], total: number) {
  const key = `skky_purchase_${orderNumber}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  const value = total / 100;
  both(
    () =>
      window.fbq!(
        "track",
        "Purchase",
        { content_ids: items.map((i) => i.id), content_type: "product", value, currency: "EGP", num_items: items.length },
        { eventID: orderNumber }
      ),
    () =>
      window.ttq!.track(
        "CompletePayment",
        {
          contents: items.map((i) => ({ content_id: i.id, content_name: i.name, quantity: i.qty, price: i.price / 100 })),
          content_type: "product",
          value,
          currency: "EGP",
        },
        { event_id: orderNumber }
      )
  );
}
