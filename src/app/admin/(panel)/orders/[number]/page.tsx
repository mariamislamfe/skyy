import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { orderView } from "@/lib/orders";
import { ActionForm, Submit } from "@/components/admin/forms";
import { setOrderStatus } from "../actions";

export const metadata = { title: "order" };

const NEXT: Record<string, string[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: ["new"],
};

export default async function OrderDetail({ params }: PageProps<"/admin/orders/[number]">) {
  const { number } = await params;
  const row = db().prepare("SELECT * FROM orders WHERE number = ?").get(Number(number)) as Record<string, unknown> | undefined;
  if (!row) notFound();
  const o = orderView(row);
  const wa = o.phone.replace(/^0/, "20").replace(/^\+/, "");

  return (
    <>
      <header className="adm-head adm-toolbar">
        <div>
          <p className="label">
            <Link href="/admin/orders">orders</Link> / Nº {o.number}
          </p>
          <h1 className="display adm-title">
            Nº {o.number} <span className={`pill pill--${o.status}`}>{o.status}</span>
          </h1>
          <p className="muted">placed {o.createdAt} (UTC) · cash on delivery</p>
        </div>
        <div className="adm-row-actions">
          {NEXT[o.status]?.map((s) => (
            <ActionForm key={s} action={setOrderStatus} confirm={s === "cancelled" ? `cancel order ${o.number}? stock goes back to the shelf.` : undefined}>
              <input type="hidden" name="number" value={o.number} />
              <input type="hidden" name="status" value={s} />
              <Submit className={s === "cancelled" ? "btn btn--sm btn--ghost" : "btn btn--sm"}>mark {s}</Submit>
            </ActionForm>
          ))}
        </div>
      </header>
      <div className="adm-cols">
        <section className="adm-card">
          <h2 className="adm-card__title">items</h2>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <tbody>
                {o.items.map((i, k) => (
                  <tr key={k}>
                    <td>
                      {i.title} <span className="muted">· {i.variantTitle}</span>
                    </td>
                    <td className="num">
                      {i.qty} × {formatPrice(i.unitPrice)}
                    </td>
                    <td className="num">{formatPrice(i.lineTotal)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}>subtotal</td>
                  <td className="num">{formatPrice(o.subtotal)}</td>
                </tr>
                <tr>
                  <td colSpan={2}>shipping</td>
                  <td className="num">{o.shipping ? formatPrice(o.shipping) : "free"}</td>
                </tr>
                <tr>
                  <td colSpan={2}>
                    <strong>to collect</strong>
                  </td>
                  <td className="num">
                    <strong>{formatPrice(o.total)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="adm-card">
          <h2 className="adm-card__title">customer</h2>
          <dl className="adm-dl">
            <dt>name</dt>
            <dd>{o.name}</dd>
            <dt>phone</dt>
            <dd dir="ltr">
              <a href={`tel:${o.phone}`}>{o.phone}</a> ·{" "}
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                whatsapp
              </a>
            </dd>
            {o.email && (
              <>
                <dt>email</dt>
                <dd>
                  <a href={`mailto:${o.email}`}>{o.email}</a>
                </dd>
              </>
            )}
            <dt>address</dt>
            <dd>
              {o.address}
              <br />
              {o.city}, {o.governorate}
            </dd>
            {o.notes && (
              <>
                <dt>notes</dt>
                <dd>{o.notes}</dd>
              </>
            )}
          </dl>
        </section>
      </div>
    </>
  );
}
