import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export const metadata = { title: "orders" };

const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
const PAGE = 50;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && (STATUSES as readonly string[]).includes(sp.status) ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const page = Math.max(1, Math.trunc(Number(sp.page) || 1));
  const where: string[] = [];
  const args: unknown[] = [];
  if (status) {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(CAST(number AS TEXT) = ? OR name LIKE ? OR phone LIKE ?)");
    args.push(q, `%${q}%`, `%${q.replace(/\s/g, "")}%`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = db()
    .prepare(`SELECT number, name, phone, governorate, total, status, created_at FROM orders ${w} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...args, PAGE + 1, (page - 1) * PAGE) as { number: number; name: string; phone: string; governorate: string; total: number; status: string; created_at: string }[];
  const counts = Object.fromEntries(
    (db().prepare("SELECT status, COUNT(*) n FROM orders GROUP BY status").all() as { status: string; n: number }[]).map((r) => [r.status, r.n])
  );
  const more = rows.length > PAGE;
  const qs = (o: Record<string, string | number>) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    for (const [k, v] of Object.entries(o)) p.set(k, String(v));
    return `?${p}`;
  };

  return (
    <>
      <header className="adm-head adm-toolbar">
        <div>
          <p className="label">orders</p>
          <h1 className="display adm-title">orders</h1>
        </div>
        <form className="adm-search" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="o-q" className="sr-only">
            search orders
          </label>
          <input id="o-q" name="q" className="input" placeholder="order Nº, name or phone" defaultValue={q} maxLength={60} />
        </form>
      </header>
      <section className="adm-card">
        <nav className="adm-filters" aria-label="filter by status">
          <Link href="/admin/orders" aria-current={!status ? "page" : undefined}>
            all
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={`/admin/orders?status=${s}`} aria-current={status === s ? "page" : undefined}>
              {s} {counts[s] ? <span>({counts[s]})</span> : null}
            </Link>
          ))}
        </nav>
        {rows.length === 0 ? (
          <p className="adm-empty">{q || status ? "no orders match." : "no orders yet."}</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>date</th>
                  <th>customer</th>
                  <th>phone</th>
                  <th>governorate</th>
                  <th>status</th>
                  <th className="num">total</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, PAGE).map((o) => (
                  <tr key={o.number}>
                    <td>
                      <Link href={`/admin/orders/${o.number}`}>{o.number}</Link>
                    </td>
                    <td className="muted">{o.created_at.slice(0, 16)}</td>
                    <td>{o.name}</td>
                    <td dir="ltr">{o.phone}</td>
                    <td>{o.governorate}</td>
                    <td>
                      <span className={`pill pill--${o.status}`}>{o.status}</span>
                    </td>
                    <td className="num">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="adm-row-actions">
          {page > 1 && (
            <Link className="adm-link" href={qs({ page: page - 1 })}>
              ← newer
            </Link>
          )}
          {more && (
            <Link className="adm-link" href={qs({ page: page + 1 })}>
              older →
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
