"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, type CartLine } from "@/components/shop/CartProvider";
import { formatPrice } from "@/lib/money";
import { trackInitiateCheckout } from "@/lib/track";
import { Arrow } from "@/components/shop/icons";

type QuoteLine = {
  variantId: number;
  productId: number;
  handle: string;
  title: string;
  variantTitle: string;
  image: string;
  world: string | null;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  available: boolean;
  problem?: string;
};
type Quote = { lines: QuoteLine[]; subtotal: number; shipping: number; total: number; ok: boolean };

const IDEM_KEY = "skky_checkout_key";

function newKey() {
  const c = globalThis.crypto;
  return c?.randomUUID ? c.randomUUID() : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export function Checkout({ governorates, deliveryText }: { governorates: string[]; deliveryText: string }) {
  const { lines, ready, replace, clear } = useCart();
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteErr, setQuoteErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [placed, setPlaced] = useState(false);
  const tracked = useRef(false);
  const placing = useRef(false);

  const items = useMemo(() => lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), [lines]);
  const itemsKey = JSON.stringify(items);

  // the server prices the bag; the browser's numbers are display only
  useEffect(() => {
    if (!ready || placing.current || items.length === 0) return;
    let cancelled = false;
    fetch("/api/cart/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items }) })
      .then((r) => r.json())
      .then((q: Quote) => {
        if (cancelled) return;
        setQuote(q);
        setQuoteErr("");
        // keep the drawer in step with real prices (silently)
        const priceDrift = q.lines.some((ql) => lines.find((l) => l.variantId === ql.variantId)?.price !== ql.unitPrice);
        if (priceDrift) replace(lines.map((l) => ({ ...l, price: q.lines.find((ql) => ql.variantId === l.variantId)?.unitPrice ?? l.price })));
      })
      .catch(() => !cancelled && setQuoteErr("couldn’t load your bag — check your connection and refresh."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-quote only when the items change
  }, [ready, itemsKey]);

  useEffect(() => {
    if (tracked.current || !quote?.ok || quote.lines.length === 0) return;
    tracked.current = true;
    trackInitiateCheckout(
      quote.lines.map((l) => ({ id: String(l.variantId), name: `${l.title} ${l.variantTitle}`, price: l.unitPrice, qty: l.qty })),
      quote.total
    );
  }, [quote]);

  const fixBag = () => {
    if (!quote) return;
    const next: CartLine[] = quote.lines
      .filter((q) => q.available && q.qty > 0)
      .map((q) => ({
        variantId: q.variantId,
        productId: q.productId,
        handle: q.handle,
        title: q.title,
        variantTitle: q.variantTitle,
        price: q.unitPrice,
        image: q.image,
        world: q.world,
        qty: q.qty,
      }));
    replace(next);
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !quote?.ok) return;
    setBusy(true);
    setError(null);
    let key = sessionStorage.getItem(IDEM_KEY);
    if (!key) {
      key = newKey();
      sessionStorage.setItem(IDEM_KEY, key);
    }
    const f = new FormData(e.currentTarget);
    const body = {
      idempotencyKey: key,
      name: f.get("name"),
      phone: f.get("phone"),
      email: f.get("email"),
      governorate: f.get("governorate"),
      city: f.get("city"),
      address: f.get("address"),
      notes: f.get("notes"),
      items,
    };
    const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok && data?.ok) {
      placing.current = true;
      setPlaced(true);
      sessionStorage.removeItem(IDEM_KEY);
      clear();
      router.replace(`/order/${data.number}?t=${encodeURIComponent(data.token)}`);
      return;
    }
    setBusy(false);
    if (data?.quote) setQuote(data.quote);
    setError({ msg: data?.error || "something went wrong — please try again.", field: data?.field });
    if (data?.field) (document.getElementById(`co-${data.field}`) as HTMLElement | null)?.focus();
  }

  if (!ready) return <div className="checkout checkout--loading wrap" aria-busy="true" />;

  if (lines.length === 0 && !placed)
    return (
      <div className="checkout-empty wrap">
        <p className="label">checkout</p>
        <h1 className="display">
          your bag is <em>empty.</em>
        </h1>
        <p className="muted">every outfit needs an accessory. start with a cap.</p>
        <Link href="/collections/fragrance" className="btn">
          shop fragrance <Arrow />
        </Link>
      </div>
    );

  const problems = quote?.lines.filter((l) => l.problem) ?? [];
  const fe = (f: string) => (error?.field === f ? { "aria-invalid": true as const, "aria-describedby": "co-error" } : {});

  return (
    <div className="checkout wrap">
      <div className="checkout__main">
        <p className="label">checkout · cash on delivery</p>
        <h1 className="display checkout__title">
          almost <em>yours.</em>
        </h1>

        <button className="checkout__toggle" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} aria-controls="co-summary">
          <span>{summaryOpen ? "hide" : "show"} order summary</span>
          <span className="price">{quote ? formatPrice(quote.total) : "…"}</span>
        </button>

        <form className="co-form" onSubmit={submit} noValidate>
          <fieldset>
            <legend className="label">who’s it for</legend>
            <div className="field">
              <label htmlFor="co-name">full name *</label>
              <input id="co-name" name="name" className="input" required minLength={2} maxLength={80} autoComplete="name" {...fe("name")} />
            </div>
            <div className="co-two">
              <div className="field">
                <label htmlFor="co-phone">mobile number *</label>
                <input
                  id="co-phone"
                  name="phone"
                  className="input ltr"
                  dir="ltr"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={16}
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                  {...fe("phone")}
                />
                <span className="field__hint">the courier will call this number</span>
              </div>
              <div className="field">
                <label htmlFor="co-email">email</label>
                <input id="co-email" name="email" className="input" type="email" maxLength={120} autoComplete="email" placeholder="optional" {...fe("email")} />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="label">where to</legend>
            <div className="co-two">
              <div className="field">
                <label htmlFor="co-governorate">governorate *</label>
                <select id="co-governorate" name="governorate" className="select" required defaultValue="" autoComplete="address-level1" {...fe("governorate")}>
                  <option value="" disabled>
                    choose…
                  </option>
                  {governorates.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="co-city">city / area *</label>
                <input id="co-city" name="city" className="input" required minLength={2} maxLength={60} autoComplete="address-level2" {...fe("city")} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="co-address">address *</label>
              <input
                id="co-address"
                name="address"
                className="input"
                required
                minLength={8}
                maxLength={240}
                autoComplete="street-address"
                placeholder="street, building, floor, apartment"
                {...fe("address")}
              />
            </div>
            <div className="field">
              <label htmlFor="co-notes">notes for the courier</label>
              <textarea id="co-notes" name="notes" className="textarea" rows={2} maxLength={400} placeholder="landmark, best time to call… (optional)" />
            </div>
          </fieldset>

          <div className="co-pay">
            <span className="co-pay__dot" aria-hidden="true" />
            <div>
              <p className="co-pay__title">cash on delivery</p>
              <p className="muted">pay when your order arrives. {deliveryText}.</p>
            </div>
          </div>

          {error && (
            <p id="co-error" className="notice notice--err" role="alert">
              {error.msg}
            </p>
          )}

          <button className="btn btn--block co-submit" disabled={busy || !quote?.ok}>
            {busy ? "placing your order…" : quote ? <>place order · <span className="price">{formatPrice(quote.total)}</span></> : "loading your bag…"}
          </button>
          <p className="co-fine muted">
            by placing your order you agree to our <Link href="/pages/policies">delivery &amp; cancellation policies</Link>. orders can’t be modified once
            placed.
          </p>
        </form>
      </div>

      <aside id="co-summary" className="co-summary" data-open={summaryOpen} aria-label="Order summary">
        <div className="co-summary__inner">
          <p className="label">your bag</p>
          {quoteErr && <p className="notice notice--err">{quoteErr}</p>}
          {problems.length > 0 && (
            <div className="notice notice--err co-problems" role="alert">
              <p>some items changed since you added them:</p>
              <ul>
                {problems.map((p) => (
                  <li key={p.variantId}>
                    {p.title} {p.variantTitle} — {p.problem}
                  </li>
                ))}
              </ul>
              <button type="button" className="btn btn--sm" onClick={fixBag}>
                update my bag
              </button>
            </div>
          )}
          <ul className="co-lines">
            {(quote?.lines ?? []).map((l) => (
              <li key={l.variantId} className="co-line" data-problem={!!l.problem}>
                <span className="co-line__img">
                  {l.image && <Image src={l.image} alt="" width={120} height={120} sizes="60px" />}
                  <span className="co-line__qty">{l.qty}</span>
                </span>
                <span className="co-line__name">
                  <span className="display italic">{l.title}</span>
                  <span className="muted">{l.variantTitle}</span>
                </span>
                <span className="price">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
            {!quote && !quoteErr && <li className="muted">pricing your bag…</li>}
          </ul>
          {quote && (
            <dl className="co-totals">
              <div>
                <dt>subtotal</dt>
                <dd className="price">{formatPrice(quote.subtotal)}</dd>
              </div>
              <div>
                <dt>shipping</dt>
                <dd className="price">{quote.shipping ? formatPrice(quote.shipping) : "free"}</dd>
              </div>
              <div className="co-totals__total">
                <dt>total</dt>
                <dd className="price">{formatPrice(quote.total)}</dd>
              </div>
            </dl>
          )}
          <p className="co-note muted">due to hygiene reasons, exchanges and refunds are not available.</p>
        </div>
      </aside>
    </div>
  );
}
