import { db } from "@/lib/db";

export const metadata = { title: "subscribers" };

export default function SubscribersPage() {
  const rows = db().prepare("SELECT email, created_at FROM subscribers ORDER BY id DESC LIMIT 500").all() as { email: string; created_at: string }[];
  const total = (db().prepare("SELECT COUNT(*) n FROM subscribers").get() as { n: number }).n;
  return (
    <>
      <header className="adm-head adm-toolbar">
        <div>
          <p className="label">subscribers</p>
          <h1 className="display adm-title">email list</h1>
          <p className="muted">{total} people signed up from the store footer.</p>
        </div>
        {total > 0 && (
          <a href="/admin/subscribers/export" className="btn btn--sm" download>
            download csv
          </a>
        )}
      </header>
      <section className="adm-card">
        {rows.length === 0 ? (
          <p className="adm-empty">no subscribers yet.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>email</th>
                  <th>joined</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.email}>
                    <td>{r.email}</td>
                    <td className="muted">{r.created_at.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
