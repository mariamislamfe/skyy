import Link from "next/link";
import { listProducts, priceRange } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";

export const metadata = { title: "products" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const products = listProducts({ includeDrafts: true });
  return (
    <>
      <header className="adm-head adm-toolbar">
        <div>
          <p className="label">products</p>
          <h1 className="display adm-title">products</h1>
        </div>
        <Link href="/admin/products/new" className="btn btn--sm">
          + new product
        </Link>
      </header>
      {sp.deleted && <p className="notice notice--ok">product deleted.</p>}
      <section className="adm-card">
        {products.length === 0 ? (
          <p className="adm-empty">no products yet — add your first one.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th />
                  <th>product</th>
                  <th>type</th>
                  <th>sizes · stock</th>
                  <th>status</th>
                  <th className="num">price</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const { min, max } = priceRange(p);
                  return (
                    <tr key={p.id}>
                      <td>
                        {/* eslint-disable-next-line @next/next/no-img-element -- tiny admin thumb */}
                        {p.images[0] ? <img className="adm-thumb" src={p.images[0].src} alt="" loading="lazy" width={44} height={44} /> : <span className="adm-thumb" />}
                      </td>
                      <td>
                        <Link href={`/admin/products/${p.id}`}>{p.title}</Link>
                        <br />
                        <span className="muted">/{p.handle}</span>
                      </td>
                      <td>{p.kind}</td>
                      <td>
                        {p.variants.map((v) => (
                          <span key={v.id} className="pill" style={{ marginInlineEnd: 4, opacity: v.available ? 1 : 0.5 }}>
                            {v.title} · {v.stock === null ? "∞" : v.stock}
                          </span>
                        ))}
                      </td>
                      <td>
                        <span className={`pill pill--${p.status}`}>{p.status}</span>
                      </td>
                      <td className="num">{min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted" style={{ fontSize: 13 }}>
          ∞ = stock not tracked (always available). set a number to track stock — it goes down with every order and back up if an order is cancelled.
        </p>
      </section>
    </>
  );
}
