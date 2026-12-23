import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByToken } from "@/lib/orders";
import { getSetting } from "@/lib/settings";
import { formatPrice } from "@/lib/money";
import { PurchaseTracker } from "@/components/checkout/PurchaseTracker";
import { Arrow } from "@/components/shop/icons";
import "../order.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "order confirmed", robots: { index: false, follow: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[number]">) {
  const { number } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" ? sp.t : "";
  const n = Number(number);
  if (!Number.isInteger(n) || n <= 0 || !token || token.length > 64) notFound();
  const order = getOrderByToken(n, token);
  if (!order) notFound();
  const store = getSetting("store");
  const first = order.name.split(/\s+/)[0];

  return (
    <div className="order wrap">
      <PurchaseTracker
        number={String(order.number)}
        total={order.total}
        items={order.items.map((i) => ({ id: String(i.variantId ?? i.productId ?? 0), name: `${i.title} ${i.variantTitle}`, price: i.unitPrice, qty: i.qty }))}
      />
      <section className="order__hello">
        <p className="label">order Nº {order.number}</p>
        <h1 className="display order__title">
          it’s yours, <em>{first}.</em>
        </h1>
        <p className="order__lead">
          we’ve got your order and we’re getting it ready. you’ll pay <span className="price">{formatPrice(order.total)}</span> in cash when it arrives.
        </p>
        <ul className="order__next">
          <li>
            <span className="order__step">01</span>
            <span>
              <strong>keep your phone nearby 📱</strong> — the courier will call <span className="ltr" dir="ltr">{order.phone}</span> up to 3 times. if all attempts go
              unanswered, the order is cancelled automatically.
            </span>
          </li>
          <li>
            <span className="order__step">02</span>
            <span>
              <strong>changed your mind?</strong> orders can’t be modified once placed. dm us within 24 hours to cancel
              {store.instagram && (
                <>
                  {" "}
                  on{" "}
                  <a href={store.instagram} target="_blank" rel="noopener noreferrer">
                    instagram
                  </a>
                </>
              )}
              .
            </span>
          </li>
          <li>
            <span className="order__step">03</span>
            <span>
              <strong>when it arrives</strong> — packages can’t be opened while the courier is present. check it after receiving and{" "}
              <Link href="/pages/contact">contact us within 24 hours</Link> if anything’s wrong.
            </span>
          </li>
        </ul>
        <Link href="/collections/all" className="btn btn--ghost">
          keep browsing <Arrow />
        </Link>
      </section>

      <aside className="tag" aria-label="Order details">
        <span className="tag__hole" aria-hidden="true" />
        <p className="wordmark tag__brand">SKKY</p>
        <p className="label">Nº {order.number}</p>
        <ul className="tag__items">
          {order.items.map((i, k) => (
            <li key={k}>
              <span>
                <span className="display italic">{i.title}</span> <span className="muted">{i.variantTitle} × {i.qty}</span>
              </span>
              <span className="price">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="tag__totals">
          <div>
            <dt>subtotal</dt>
            <dd className="price">{formatPrice(order.subtotal)}</dd>
          </div>
          <div>
            <dt>shipping</dt>
            <dd className="price">{order.shipping ? formatPrice(order.shipping) : "free"}</dd>
          </div>
          <div className="tag__total">
            <dt>cash on delivery</dt>
            <dd className="price">{formatPrice(order.total)}</dd>
          </div>
        </dl>
        <div className="tag__ship">
          <p className="label">ships to</p>
          <p>
            {order.name}
            <br />
            {order.address}
            <br />
            {order.city}, {order.governorate}
          </p>
          <p className="muted">{store.deliveryText}</p>
        </div>
      </aside>
    </div>
  );
}
