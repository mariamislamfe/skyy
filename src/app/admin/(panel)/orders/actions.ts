"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { FormState } from "@/components/admin/forms";

const ALLOWED: Record<string, string[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: ["new"],
};

export async function setOrderStatus(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const number = Math.trunc(Number(data.get("number")));
  const status = String(data.get("status"));
  const conn = db();
  const order = conn.prepare("SELECT id, status FROM orders WHERE number = ?").get(number) as { id: number; status: string } | undefined;
  if (!order) return { error: "order not found." };
  if (!ALLOWED[order.status]?.includes(status)) return { error: `can’t go from ${order.status} to ${status}.` };

  const tx = conn.transaction(() => {
    const items = conn.prepare("SELECT variant_id, qty FROM order_items WHERE order_id = ?").all(order.id) as { variant_id: number | null; qty: number }[];
    // cancelling puts tracked stock back; re-opening a cancelled order takes it again
    if (status === "cancelled")
      for (const i of items) if (i.variant_id) conn.prepare("UPDATE variants SET stock = stock + ? WHERE id = ? AND stock IS NOT NULL").run(i.qty, i.variant_id);
    if (order.status === "cancelled" && status === "new")
      for (const i of items) if (i.variant_id) conn.prepare("UPDATE variants SET stock = MAX(0, stock - ?) WHERE id = ? AND stock IS NOT NULL").run(i.qty, i.variant_id);
    conn.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, order.id);
  });
  tx();
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout"); // stock may have changed on the store
  return { ok: true, message: `order ${number} marked ${status}.` };
}
