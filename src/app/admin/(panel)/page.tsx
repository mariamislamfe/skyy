import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { getSetting, resolvedSeason } from "@/lib/settings";
import { SEASON_PRESETS, presetById } from "@/lib/seasons/presets";
import { todayInCairo, upcoming } from "@/lib/seasons/calendar";

export const metadata = { title: "overview" };

type Row = { n: number; s: number | null };

export default function Overview() {
  const conn = db();
  const today = todayInCairo();
  const q = (sql: string, ...a: unknown[]) => conn.prepare(sql).get(...a) as Row;
  // created_at is UTC; Cairo is UTC+2/+3 — good enough for a dashboard glance
  const todayStats = q("SELECT COUNT(*) n, SUM(total) s FROM orders WHERE status != 'cancelled' AND date(created_at, '+2 hours') = ?", today);
  const weekStats = q("SELECT COUNT(*) n, SUM(total) s FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', '-7 days')");
  const pending = q("SELECT COUNT(*) n, 0 s FROM orders WHERE status = 'new'");
  const recent = conn.prepare("SELECT number, name, governorate, total, status, created_at FROM orders ORDER BY id DESC LIMIT 8").all() as {
    number: number;
    name: string;
    governorate: string;
    total: number;
    status: string;
    created_at: string;
  }[];
  const low = conn
    .prepare(
      `SELECT p.id, p.title, v.title vt, v.stock FROM variants v JOIN products p ON p.id = v.product_id
       WHERE v.stock IS NOT NULL AND v.stock <= 5 AND p.status = 'active' ORDER BY v.stock ASC LIMIT 8`
    )
    .all() as { id: number; title: string; vt: string; stock: number }[];
  const s = getSetting("seasons");
  const season = resolvedSeason();
  const next = upcoming(today, SEASON_PRESETS, s.custom, s.hijriOffset, 365).find((w) => w.id !== season.id && w.start > today);
  const pixels = getSetting("pixels");

  return (
    <>
      <header className="adm-head">
        <p className="label">overview</p>
        <h1 className="display adm-title">
          good to see you <em>again.</em>
        </h1>
      </header>

      <section className="adm-stats">
        <div className="adm-card adm-stat">
          <span className="label">today</span>
          <span className="adm-stat__n">{todayStats.n}</span>
          <span className="muted">orders · {formatPrice(todayStats.s ?? 0)}</span>
        </div>
        <div className="adm-card adm-stat">
          <span className="label">last 7 days</span>
          <span className="adm-stat__n">{weekStats.n}</span>
          <span className="muted">orders · {formatPrice(weekStats.s ?? 0)}</span>
        </div>
        <Link href="/admin/orders?status=new" className="adm-card adm-stat">
          <span className="label">waiting for confirmation</span>
          <span className="adm-stat__n">{pending.n}</span>
          <span className="muted">new orders →</span>
        </Link>
        <Link href="/admin/seasons" className="adm-card adm-stat" style={{ background: season.tokens.btnBg, color: season.tokens.btnInk }}>
          <span className="label">live theme</span>
          <span className="adm-stat__n" style={{ fontSize: 28 }}>
            {season.name}
          </span>
          <span style={{ opacity: 0.8, fontSize: 13 }}>{next ? `next: ${presetById(next.id)?.name} · ${next.start}` : "manage themes →"}</span>
        </Link>
      </section>

      <div className="adm-cols">
        <section className="adm-card">
          <div className="adm-toolbar">
            <h2 className="adm-card__title">latest orders</h2>
            <Link href="/admin/orders" className="adm-link">
              all orders
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="adm-empty">no orders yet. they’ll show up here the moment one is placed.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Nº</th>
                    <th>customer</th>
                    <th>status</th>
                    <th className="num">total</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.number}>
                      <td>
                        <Link href={`/admin/orders/${o.number}`}>{o.number}</Link>
                      </td>
                      <td>
                        {o.name}
                        <br />
                        <span className="muted">{o.governorate}</span>
                      </td>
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
        </section>

        <section className="adm-card">
          <h2 className="adm-card__title">needs attention</h2>
          <ul className="adm-list">
            {low.map((v) => (
              <li key={v.id + v.vt}>
                <Link href={`/admin/products/${v.id}`}>
                  {v.title} {v.vt}
                </Link>{" "}
                — {v.stock === 0 ? <strong>sold out</strong> : `${v.stock} left`}
              </li>
            ))}
            {low.length === 0 && <li className="muted">no low-stock sizes (stock is only tracked where you set a number).</li>}
            {pixels.meta.length === 0 && pixels.tiktok.length === 0 && (
              <li>
                no tracking pixels yet — <Link href="/admin/settings">add your Meta / TikTok pixel IDs</Link>
              </li>
            )}
          </ul>
        </section>
      </div>
    </>
  );
}
