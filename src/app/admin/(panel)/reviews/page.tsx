import Link from "next/link";
import { db } from "@/lib/db";
import { ActionForm, Submit } from "@/components/admin/forms";
import { setReviewStatus, deleteReview } from "./actions";

export const metadata = { title: "reviews" };
const TABS = ["pending", "approved", "hidden"] as const;

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  const sp = await searchParams;
  const tab = (TABS as readonly string[]).includes(String(sp.status)) ? String(sp.status) : "pending";
  const rows = db()
    .prepare(
      `SELECT r.id, r.author, r.rating, r.body, r.verified, r.created_at, p.title, p.handle FROM reviews r JOIN products p ON p.id = r.product_id
       WHERE r.status = ? ORDER BY r.id DESC LIMIT 200`
    )
    .all(tab) as { id: number; author: string; rating: number; body: string; verified: number; created_at: string; title: string; handle: string }[];
  const counts = Object.fromEntries((db().prepare("SELECT status, COUNT(*) n FROM reviews GROUP BY status").all() as { status: string; n: number }[]).map((r) => [r.status, r.n]));

  return (
    <>
      <header className="adm-head">
        <p className="label">reviews</p>
        <h1 className="display adm-title">reviews</h1>
        <p className="muted">new reviews from the store wait here until you approve them.</p>
      </header>
      <section className="adm-card">
        <nav className="adm-filters" aria-label="filter reviews">
          {TABS.map((t) => (
            <Link key={t} href={`/admin/reviews?status=${t}`} aria-current={tab === t ? "page" : undefined}>
              {t} ({counts[t] ?? 0})
            </Link>
          ))}
        </nav>
        {rows.length === 0 ? (
          <p className="adm-empty">nothing here.</p>
        ) : (
          <ul className="adm-reviews">
            {rows.map((r) => {
              const ar = /[؀-ۿ]/.test(r.body);
              return (
                <li key={r.id} className="adm-review">
                  <div className="adm-review__meta">
                    <strong>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</strong> · {r.author} {r.verified ? "· verified" : ""} · on{" "}
                    <a href={`/products/${r.handle}`} target="_blank" rel="noopener noreferrer">
                      {r.title}
                    </a>{" "}
                    · <span className="muted">{r.created_at.slice(0, 10)}</span>
                  </div>
                  <p dir={ar ? "rtl" : undefined} className={ar ? "ar" : undefined}>
                    {r.body}
                  </p>
                  <div className="adm-row-actions">
                    {tab !== "approved" && (
                      <ActionForm action={setReviewStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value="approved" />
                        <Submit>approve</Submit>
                      </ActionForm>
                    )}
                    {tab !== "hidden" && (
                      <ActionForm action={setReviewStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value="hidden" />
                        <Submit className="btn btn--sm btn--ghost">hide</Submit>
                      </ActionForm>
                    )}
                    <ActionForm action={deleteReview} confirm="delete this review for good?">
                      <input type="hidden" name="id" value={r.id} />
                      <Submit className="adm-link" pendingText="deleting…">
                        delete
                      </Submit>
                    </ActionForm>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
