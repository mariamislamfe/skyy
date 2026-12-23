import type { Metadata } from "next";
import Link from "next/link";
import { POLICIES, REFUND_POLICY } from "@/lib/content";
import "../pages.css";

export const metadata: Metadata = { title: "SKKY policy", description: "delivery attempts, order modification, cancellations and packaging." };

export default function Policies() {
  return (
    <div className="info">
      <header className="info-hero wrap">
        <p className="label">the fine print</p>
        <h1 className="display info-hero__title">
          SKKY <em>policy</em>
        </h1>
        <nav className="policy-toc" aria-label="On this page">
          {POLICIES.map((p) => (
            <a key={p.id} href={`#${p.id}`}>
              {p.title}
            </a>
          ))}
          <a href="#exchange-refund">exchange &amp; refund</a>
        </nav>
      </header>
      <div className="wrap policy-list">
        {[...POLICIES, { id: "exchange-refund", title: "exchange & refund", body: REFUND_POLICY }].map((p, i) => (
          <section key={p.id} id={p.id} className="policy" aria-labelledby={`${p.id}-t`}>
            <span className="policy__num display italic">0{i + 1}</span>
            <div>
              <h2 id={`${p.id}-t`} className="display policy__title">
                {p.title}
              </h2>
              {p.body.map((b, j) => (
                <p key={j}>{b}</p>
              ))}
              {p.id === "exchange-refund" && (
                <Link href="/pages/contact" className="policy__link">
                  report an issue with your order →
                </Link>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
