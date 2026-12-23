import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { resolvedSeason } from "@/lib/settings";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "./account/actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = {
    orders: (db().prepare("SELECT COUNT(*) n FROM orders WHERE status = 'new'").get() as { n: number }).n,
    reviews: (db().prepare("SELECT COUNT(*) n FROM reviews WHERE status = 'pending'").get() as { n: number }).n,
    messages: (db().prepare("SELECT COUNT(*) n FROM messages WHERE read = 0").get() as { n: number }).n,
  };
  const season = resolvedSeason();
  return (
    <div className="adm-shell">
      <AdminNav counts={counts} email={admin.email} season={{ name: season.name, accent: season.tokens.btnBg }} signOut={signOut} />
      <main className="adm-main" id="main">
        {children}
      </main>
    </div>
  );
}
