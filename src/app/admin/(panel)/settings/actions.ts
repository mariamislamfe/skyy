"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { setSetting } from "@/lib/settings";
import type { FormState } from "@/components/admin/forms";

const ids = (v: FormDataEntryValue | null) =>
  [
    ...new Set(
      String(v ?? "")
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];

export async function savePixels(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const meta = ids(data.get("meta"));
  const tiktok = ids(data.get("tiktok")).map((s) => s.toUpperCase());
  if (meta.length > 5 || tiktok.length > 5) return { error: "up to 5 IDs each." };
  const badMeta = meta.find((m) => !/^\d{8,20}$/.test(m));
  if (badMeta) return { error: `“${badMeta.slice(0, 30)}” isn’t a Meta Pixel ID — it should be 8–20 digits.` };
  const badTt = tiktok.find((t) => !/^[A-Z0-9]{10,30}$/.test(t));
  if (badTt) return { error: `“${badTt.slice(0, 30)}” isn’t a TikTok Pixel ID — letters and digits only.` };
  setSetting("pixels", { meta, tiktok });
  revalidatePath("/", "layout");
  return { ok: true, message: meta.length || tiktok.length ? "pixels saved — they load on the store from now on." : "pixels removed — no tracking on the store." };
}

export async function saveStore(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const fee = Number(String(data.get("shippingFee") ?? "0").trim() || 0);
  if (!Number.isFinite(fee) || fee < 0 || fee > 10000) return { error: "shipping fee must be between 0 and 10,000 EGP." };
  const deliveryText = String(data.get("deliveryText") ?? "").trim().slice(0, 120);
  const instagram = String(data.get("instagram") ?? "").trim().slice(0, 200);
  if (instagram && !/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._\/-]+$/.test(instagram)) return { error: "the instagram link should look like https://www.instagram.com/yourname" };
  const whatsapp = String(data.get("whatsapp") ?? "").replace(/\D/g, "").slice(0, 15);
  if (whatsapp && whatsapp.length < 10) return { error: "the whatsapp number looks too short — include the country code (20…)." };
  setSetting("store", { shippingFee: Math.round(fee * 100), deliveryText, instagram, whatsapp });
  revalidatePath("/", "layout");
  return { ok: true, message: "saved." };
}
