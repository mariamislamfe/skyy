import { getSetting } from "@/lib/settings";
import { ActionForm, Submit } from "@/components/admin/forms";
import { savePixels, saveStore } from "./actions";

export const metadata = { title: "store settings" };

export default function SettingsPage() {
  const store = getSetting("store");
  const pixels = getSetting("pixels");
  return (
    <>
      <header className="adm-head">
        <p className="label">store settings</p>
        <h1 className="display adm-title">store settings</h1>
      </header>
      <div className="adm-cols">
        <section className="adm-card">
          <h2 className="adm-card__title">shipping &amp; contact</h2>
          <ActionForm action={saveStore} className="adm-form">
            <div className="field">
              <label htmlFor="st-fee">shipping fee (EGP)</label>
              <input id="st-fee" name="shippingFee" className="input" inputMode="decimal" defaultValue={store.shippingFee / 100} />
              <span className="field__hint">0 = free shipping. added to every order total on the server.</span>
            </div>
            <div className="field">
              <label htmlFor="st-delivery">delivery estimate</label>
              <input id="st-delivery" name="deliveryText" className="input" maxLength={120} defaultValue={store.deliveryText} />
            </div>
            <div className="field">
              <label htmlFor="st-ig">instagram link</label>
              <input id="st-ig" name="instagram" type="url" className="input ltr" dir="ltr" maxLength={200} defaultValue={store.instagram} placeholder="https://www.instagram.com/…" />
            </div>
            <div className="field">
              <label htmlFor="st-wa">whatsapp number</label>
              <input id="st-wa" name="whatsapp" className="input ltr" dir="ltr" maxLength={20} defaultValue={store.whatsapp} placeholder="201xxxxxxxxx" />
              <span className="field__hint">country code + number, digits only. leave empty to hide.</span>
            </div>
            <Submit>save</Submit>
          </ActionForm>
        </section>

        <section className="adm-card">
          <h2 className="adm-card__title">tracking pixels</h2>
          <p className="muted" style={{ fontSize: 14 }}>
            add up to 5 IDs each, one per line. the store loads a pixel only when an ID is set, after the page is ready. events sent: page view, add to
            cart, initiate checkout and purchase (once per order, event id = order number).
          </p>
          <ActionForm action={savePixels} className="adm-form">
            <div className="field">
              <label htmlFor="px-meta">Meta Pixel IDs</label>
              <textarea id="px-meta" name="meta" className="textarea ltr" dir="ltr" rows={3} defaultValue={pixels.meta.join("\n")} placeholder="1234567890123456" />
              <span className="field__hint">digits only (from Events Manager)</span>
            </div>
            <div className="field">
              <label htmlFor="px-tt">TikTok Pixel IDs</label>
              <textarea id="px-tt" name="tiktok" className="textarea ltr" dir="ltr" rows={3} defaultValue={pixels.tiktok.join("\n")} placeholder="C4ABC123DEF456GHI789" />
              <span className="field__hint">letters and digits (from TikTok Events Manager)</span>
            </div>
            <Submit>save pixels</Submit>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
