"use client";
import { useActionState, useState } from "react";
import { Notice, Submit, type FormAction, type FormState } from "./forms";

type V = { id: number | null; title: string; price: number; compareAt: number | null; stock: number | null };
export type EditableProduct = {
  id: number | null;
  title: string;
  handle: string;
  kind: "fragrance" | "oil" | "bundle";
  world: string;
  tagline: string;
  description: string;
  badge: string;
  status: "active" | "draft";
  sort: number;
  notes: { top?: string[]; heart?: string[]; base?: string[]; accords?: string[] };
  details: { performance?: string; how_to_apply?: string; when_to_wear?: string; why?: string };
  images: { src: string; alt: string }[];
  variants: V[];
};

export function ProductForm({ product: p, save, remove }: { product: EditableProduct; save: FormAction; remove: FormAction }) {
  const [state, action] = useActionState(save, {} as FormState);
  const [delState, delAction] = useActionState(remove, {} as FormState);
  const [rows, setRows] = useState<V[]>([...p.variants, { id: null, title: "", price: 0, compareAt: null, stock: null }]);
  const [cover, setCover] = useState(0);
  const inv = (f: string) => (state.field === f ? { "aria-invalid": true as const } : {});

  return (
    <>
      <form action={action} className="adm-form">
        <input type="hidden" name="id" value={p.id ?? ""} />
        <div className="pe-grid">
          <div className="adm-form">
            <section className="adm-card adm-form">
              <h2 className="adm-card__title">basics</h2>
              <div className="field">
                <label htmlFor="pf-title">title</label>
                <input id="pf-title" name="title" className="input" required maxLength={80} defaultValue={p.title} {...inv("title")} />
              </div>
              <div className="field">
                <label htmlFor="pf-tagline">tagline</label>
                <input id="pf-tagline" name="tagline" className="input" maxLength={160} defaultValue={p.tagline} placeholder="deep, feminine and daring" />
              </div>
              <div className="field">
                <label htmlFor="pf-desc">description</label>
                <textarea id="pf-desc" name="description" className="textarea" rows={6} maxLength={4000} defaultValue={p.description} />
              </div>
            </section>

            <section className="adm-card adm-form">
              <h2 className="adm-card__title">sizes &amp; prices</h2>
              <input type="hidden" name="v_count" value={rows.length} />
              <div className="pe-variants">
                {rows.map((v, i) => (
                  <div key={i} className="pe-variant">
                    <input type="hidden" name={`v_id_${i}`} value={v.id ?? ""} />
                    <div className="field">
                      <label htmlFor={`v-t-${i}`}>size</label>
                      <input id={`v-t-${i}`} name={`v_title_${i}`} className="input" maxLength={40} defaultValue={v.title} placeholder={v.id ? "" : "add a size…"} {...inv(`v_title_${i}`)} />
                    </div>
                    <div className="field">
                      <label htmlFor={`v-p-${i}`}>price (EGP)</label>
                      <input id={`v-p-${i}`} name={`v_price_${i}`} className="input" inputMode="decimal" defaultValue={v.title || v.id ? v.price : ""} {...inv(`v_price_${i}`)} />
                    </div>
                    <div className="field">
                      <label htmlFor={`v-c-${i}`}>was (EGP)</label>
                      <input id={`v-c-${i}`} name={`v_compare_${i}`} className="input" inputMode="decimal" defaultValue={v.compareAt ?? ""} placeholder="—" {...inv(`v_compare_${i}`)} />
                    </div>
                    <div className="field">
                      <label htmlFor={`v-s-${i}`}>stock</label>
                      <input id={`v-s-${i}`} name={`v_stock_${i}`} className="input" inputMode="numeric" defaultValue={v.stock ?? ""} placeholder="∞" {...inv(`v_stock_${i}`)} />
                    </div>
                    {v.id ? (
                      <label className="check" title="remove this size">
                        <input type="checkbox" name={`v_remove_${i}`} />
                        <span>remove</span>
                      </label>
                    ) : (
                      <span />
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="adm-link" onClick={() => setRows((r) => [...r, { id: null, title: "", price: 0, compareAt: null, stock: null }])}>
                + another size
              </button>
              <p className="field__hint">stock empty = not tracked (always available). 0 = sold out. “was” shows a crossed-out price.</p>
            </section>

            <section className="adm-card adm-form">
              <h2 className="adm-card__title">notes</h2>
              <p className="field__hint">separate with commas. use top / heart / base, or just accords.</p>
              {(["top", "heart", "base", "accords"] as const).map((k) => (
                <div key={k} className="field">
                  <label htmlFor={`n-${k}`}>{k}</label>
                  <input id={`n-${k}`} name={`n_${k}`} className="input" maxLength={600} defaultValue={(p.notes[k] ?? []).join(", ")} />
                </div>
              ))}
            </section>

            <section className="adm-card adm-form">
              <h2 className="adm-card__title">details</h2>
              {(
                [
                  ["performance", "performance"],
                  ["how_to_apply", "how to apply"],
                  ["when_to_wear", "when to wear"],
                  ["why", "why you’ll love it"],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="field">
                  <label htmlFor={`d-${k}`}>{label}</label>
                  <textarea id={`d-${k}`} name={`d_${k}`} className="textarea" rows={3} maxLength={2000} defaultValue={p.details[k] ?? ""} />
                </div>
              ))}
            </section>
          </div>

          <div className="adm-form">
            <section className="adm-card adm-form">
              <h2 className="adm-card__title">publish</h2>
              <div className="field">
                <label htmlFor="pf-status">status</label>
                <select id="pf-status" name="status" className="select" defaultValue={p.status}>
                  <option value="active">active — on the store</option>
                  <option value="draft">draft — hidden</option>
                </select>
              </div>
              <Submit className="btn btn--block">{p.id ? "save changes" : "create product"}</Submit>
              <Notice state={state} />
            </section>

            <section className="adm-card adm-form">
              <h2 className="adm-card__title">organise</h2>
              <div className="field">
                <label htmlFor="pf-kind">type</label>
                <select id="pf-kind" name="kind" className="select" defaultValue={p.kind}>
                  <option value="fragrance">fragrance</option>
                  <option value="oil">perfume oil</option>
                  <option value="bundle">bundle</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pf-world">world (colours &amp; mood)</label>
                <select id="pf-world" name="world" className="select" defaultValue={p.world}>
                  <option value="">none (neutral)</option>
                  <option value="creme">midnight crème — pink</option>
                  <option value="stars">by the stars — sand</option>
                  <option value="sea">by the sea — aqua</option>
                  <option value="noel">noël — christmas red</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pf-badge">badge</label>
                <input id="pf-badge" name="badge" className="input" maxLength={40} defaultValue={p.badge} placeholder="e.g. christmas limited edition" />
              </div>
              <div className="field">
                <label htmlFor="pf-handle">web address</label>
                <input id="pf-handle" name="handle" className="input ltr" dir="ltr" maxLength={80} defaultValue={p.handle} placeholder="made from the title" {...inv("handle")} />
                <span className="field__hint">/products/{p.handle || "…"}</span>
              </div>
              <div className="field">
                <label htmlFor="pf-sort">order on the store</label>
                <input id="pf-sort" name="sort" type="number" className="input" min={-999} max={999} defaultValue={p.sort} />
                <span className="field__hint">lower numbers come first</span>
              </div>
            </section>

            <section className="adm-card adm-form">
              <h2 className="adm-card__title">images</h2>
              <input type="hidden" name="img_count" value={p.images.length} />
              <input type="hidden" name="img_cover" value={p.images[cover]?.src ?? ""} />
              {p.images.length > 0 && (
                <div className="pe-images">
                  {p.images.map((im, i) => (
                    <div key={im.src} className="pe-image">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                      <img src={im.src} alt="" loading="lazy" />
                      <input type="hidden" name={`img_src_${i}`} value={im.src} />
                      <input name={`img_alt_${i}`} className="input" defaultValue={im.alt} aria-label={`image ${i + 1} description`} maxLength={140} style={{ minHeight: 34, fontSize: 12 }} />
                      <label className="check">
                        <input type="radio" name="cover_pick" checked={cover === i} onChange={() => setCover(i)} />
                        <span>{i === 0 ? "cover" : "make cover"}</span>
                      </label>
                      <label className="check">
                        <input type="checkbox" name={`img_remove_${i}`} />
                        <span>remove</span>
                      </label>
                    </div>
                  ))}
                </div>
              )}
              <div className="field">
                <label htmlFor="pf-img">add images</label>
                <input id="pf-img" name="new_images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif" {...inv("new_images")} />
                <span className="field__hint">jpg, png, webp or heic, up to 10 MB each. they’re converted to webp and resized to 2000px automatically.</span>
              </div>
            </section>
          </div>
        </div>
      </form>

      {p.id && (
        <form
          action={delAction}
          className="adm-card adm-form"
          onSubmit={(e) => {
            if (!window.confirm(`delete “${p.title}” for good? its reviews are deleted too. past orders keep their record.`)) e.preventDefault();
          }}
        >
          <h2 className="adm-card__title">danger zone</h2>
          <input type="hidden" name="id" value={p.id} />
          <p className="muted">to hide it temporarily, set it to draft instead.</p>
          <Submit className="btn btn--sm btn--ghost" pendingText="deleting…">
            delete product
          </Submit>
          <Notice state={delState} />
        </form>
      )}
    </>
  );
}
