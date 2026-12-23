import Link from "next/link";
import { Arrow } from "@/components/shop/icons";

export default function NotFound() {
  return (
    <div className="wrap lost">
      <p className="label">404 · not on the rack</p>
      <h1 className="display lost__title">
        this page left the room. <em>the scent stayed.</em>
      </h1>
      <div className="lost__actions">
        <Link href="/" className="btn">
          back to the fitting room <Arrow />
        </Link>
        <Link href="/collections/all" className="btn btn--ghost">
          see everything
        </Link>
      </div>
    </div>
  );
}
