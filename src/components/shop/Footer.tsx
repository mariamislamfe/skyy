import Link from "next/link";
import { InstagramIcon } from "./icons";
import { NewsletterForm } from "./NewsletterForm";

export function Footer({ instagram }: { instagram: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer__top wrap">
        <div className="footer__news">
          <p className="display footer__title">
            join our <em>email list</em>
          </p>
          <p className="muted">get exclusive deals and early access to new products.</p>
          <NewsletterForm />
        </div>
        <nav className="footer__cols" aria-label="Footer">
          <div>
            <p className="label">shop</p>
            <Link href="/collections/fragrance">fragrance</Link>
            <Link href="/collections/perfume-oil">perfume oil</Link>
            <Link href="/collections/bundles">bundles</Link>
            <Link href="/collections/all">everything</Link>
          </div>
          <div>
            <p className="label">SKKY</p>
            <Link href="/pages/discover">discover SKKY</Link>
            <Link href="/pages/policies">SKKY policy</Link>
            <Link href="/pages/contact">exchange & refund</Link>
            {instagram && (
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="footer__ig">
                <InstagramIcon /> @theskky.co
              </a>
            )}
          </div>
        </nav>
      </div>
      <p className="footer__giant wordmark" aria-hidden="true">
        SKKY
      </p>
      <div className="footer__bottom wrap">
        <span>© {year} SKKY. isn’t just a fragrance. it’s a fashion piece.</span>
        <span dir="ltr" className="footer__credit">
          Made by{" "}
          <a href="https://www.instagram.com/websity.eg/" target="_blank" rel="noopener noreferrer">
            Websity
          </a>
        </span>
      </div>
    </footer>
  );
}
