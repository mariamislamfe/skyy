import { activeSessionCount, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ActionForm, Submit } from "@/components/admin/forms";
import { changePassword, signOutOthers } from "./actions";

export const metadata = { title: "account" };

export default async function AccountPage() {
  const admin = await requireAdmin();
  const row = db().prepare("SELECT password_changed_at FROM admins WHERE id = ?").get(admin.id) as { password_changed_at: string };
  const sessions = activeSessionCount(admin.id);
  return (
    <>
      <header className="adm-head">
        <p className="label">account</p>
        <h1 className="display adm-title">your account</h1>
        <p className="muted">
          signed in as <strong>{admin.email}</strong> · password last changed {row.password_changed_at.slice(0, 10)}
        </p>
      </header>
      <div className="adm-cols">
        <section className="adm-card">
          <h2 className="adm-card__title">change password</h2>
          <ActionForm action={changePassword} className="adm-form" resetOnSuccess>
            <div className="field">
              <label htmlFor="pw-current">current password</label>
              <input id="pw-current" name="current" type="password" className="input" required autoComplete="current-password" maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="pw-next">new password</label>
              <input id="pw-next" name="next" type="password" className="input" required minLength={8} maxLength={200} autoComplete="new-password" />
              <span className="field__hint">at least 8 characters</span>
            </div>
            <div className="field">
              <label htmlFor="pw-confirm">confirm new password</label>
              <input id="pw-confirm" name="confirm" type="password" className="input" required minLength={8} maxLength={200} autoComplete="new-password" />
            </div>
            <Submit>change password</Submit>
          </ActionForm>
        </section>
        <section className="adm-card">
          <h2 className="adm-card__title">devices</h2>
          <p className="muted">
            {sessions} active session{sessions === 1 ? "" : "s"} (including this one). sessions expire after 7 days.
          </p>
          <ActionForm action={signOutOthers}>
            <Submit className="btn btn--sm btn--ghost">sign out all other devices</Submit>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
