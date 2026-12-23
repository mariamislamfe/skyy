import type { Metadata } from "next";
import Link from "next/link";
import { REFUND_POLICY } from "@/lib/content";
import { getSetting } from "@/lib/settings";
import { ContactForm } from "@/components/shop/ContactForm";
import "../pages.css";

export const metadata: Metadata = { title: "exchange & refund", description: REFUND_POLICY[0] };
export const revalidate = 300;

export default function Contact() {
  const store = getSetting("store");
  return (
    <div className="info">
      <header className="info-hero wrap">
        <p className="label">exchange &amp; refund</p>
        <h1 className="display info-hero__title">
          something <em>wrong?</em>
        </h1>
      </header>
      <div className="wrap contact">
        <div className="contact__policy">
          {REFUND_POLICY.map((p, i) => (
            <p key={i} className={i === 0 ? "contact__lead" : undefined}>
              {p}
            </p>
          ))}
          <p className="muted">
            packages can’t be opened while the courier is present — please check your order after receiving it and reach out within 24 hours. see{" "}
            <Link href="/pages/policies">our full policy</Link>.
          </p>
          {store.instagram && (
            <p>
              prefer to dm?{" "}
              <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="contact__ig">
                @theskky.co on instagram
              </a>
            </p>
          )}
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
