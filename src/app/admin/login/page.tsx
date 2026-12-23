import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { ActionForm, Submit } from "@/components/admin/forms";
import { login } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="adm-login">
      <div className="adm-login__card">
        <p className="wordmark adm-login__brand">SKKY</p>
        <h1 className="display adm-login__title">
          the <em>dashboard</em>
        </h1>
        <ActionForm action={login} className="adm-form">
          <div className="field">
            <label htmlFor="lg-email">email</label>
            <input id="lg-email" name="email" type="email" className="input" required autoComplete="username" maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="lg-pass">password</label>
            <input id="lg-pass" name="password" type="password" className="input" required autoComplete="current-password" maxLength={200} />
          </div>
          <Submit className="btn btn--block" pendingText="signing in…">
            sign in
          </Submit>
        </ActionForm>
      </div>
    </main>
  );
}
