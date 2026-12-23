import { db } from "@/lib/db";
import { ActionForm, Submit } from "@/components/admin/forms";
import { deleteMessage, markMessage } from "./actions";

export const metadata = { title: "messages" };

export default function MessagesPage() {
  const rows = db().prepare("SELECT * FROM messages ORDER BY id DESC LIMIT 200").all() as {
    id: number;
    name: string;
    email: string;
    order_number: string;
    body: string;
    image: string;
    read: number;
    created_at: string;
  }[];
  return (
    <>
      <header className="adm-head">
        <p className="label">messages</p>
        <h1 className="display adm-title">messages</h1>
        <p className="muted">issues sent from the exchange &amp; refund page.</p>
      </header>
      <section className="adm-card">
        {rows.length === 0 ? (
          <p className="adm-empty">no messages.</p>
        ) : (
          <ul className="adm-reviews">
            {rows.map((m) => (
              <li key={m.id} className="adm-review" data-unread={!m.read}>
                <div className="adm-review__meta">
                  {!m.read && <span className="pill pill--new">new</span>} <strong>{m.name}</strong> ·{" "}
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent("your SKKY order" + (m.order_number ? ` ${m.order_number}` : ""))}`}>{m.email}</a>
                  {m.order_number && <> · order {m.order_number}</>} · <span className="muted">{m.created_at.slice(0, 16)}</span>
                </div>
                <p dir="auto" style={{ whiteSpace: "pre-wrap" }}>
                  {m.body}
                </p>
                {m.image && (
                  <a href={m.image} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private admin-only image */}
                    <img src={m.image} alt="photo sent by the customer" className="adm-msg-img" loading="lazy" />
                  </a>
                )}
                <div className="adm-row-actions">
                  <ActionForm action={markMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                    <Submit className="btn btn--sm btn--ghost">{m.read ? "mark unread" : "mark read"}</Submit>
                  </ActionForm>
                  <ActionForm action={deleteMessage} confirm="delete this message?">
                    <input type="hidden" name="id" value={m.id} />
                    <Submit className="adm-link" pendingText="deleting…">
                      delete
                    </Submit>
                  </ActionForm>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
