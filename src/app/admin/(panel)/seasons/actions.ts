"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getSetting, setSetting, type SeasonCustom } from "@/lib/settings";
import { presetById, type SeasonTokens } from "@/lib/seasons/presets";
import type { FormState } from "@/components/admin/forms";

const HEX = /^#[0-9a-f]{6}$/i;
const TOKEN_KEYS: (keyof SeasonTokens)[] = ["accent", "btnBg", "btnInk", "bar", "barInk"];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function validMonthDay(v: string) {
  const m = /^(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const mm = +m[1];
  const dd = +m[2];
  return mm >= 1 && mm <= 12 && dd >= 1 && dd <= DAYS_IN_MONTH[mm - 1];
}

const text = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

function publish() {
  // every storefront page re-renders with the new theme
  revalidatePath("/", "layout");
}

export async function saveSeasonMode(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const s = getSetting("seasons");
  const mode = String(data.get("mode"));
  if (mode !== "auto" && mode !== "manual" && mode !== "off") return { error: "choose how themes should switch." };
  const manual = String(data.get("manual") ?? s.manual);
  if (mode === "manual" && !presetById(manual)) return { error: "choose the theme to pin." };
  const offset = Math.trunc(Number(data.get("hijriOffset") ?? 0));
  if (!(offset >= -2 && offset <= 2)) return { error: "the hijri adjustment must be between −2 and +2 days." };
  setSetting("seasons", { ...s, mode, manual: presetById(manual) ? manual : s.manual, hijriOffset: offset });
  publish();
  return {
    ok: true,
    message:
      mode === "auto"
        ? "saved — themes now switch automatically with the calendar."
        : mode === "manual"
          ? `saved — “${presetById(manual)!.name}” is live until you change it.`
          : "saved — the signature look is live; seasonal themes are paused.",
    at: Date.now(),
  };
}

export async function saveSeason(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(data.get("id"));
  const preset = presetById(id);
  if (!preset) return { error: "unknown theme." };
  const s = getSetting("seasons");
  const prev = s.custom[id] ?? {};
  const next: SeasonCustom = { enabled: prev.enabled };

  // colours: keep only what differs from the preset
  const tokens: Partial<SeasonTokens> = {};
  for (const k of TOKEN_KEYS) {
    const v = text(data.get(`t_${k}`), 7);
    if (!v) continue;
    if (!HEX.test(v)) return { error: "colours must be hex values like #C8152F.", field: `t_${k}` };
    if (v.toLowerCase() !== preset.tokens[k].toLowerCase()) tokens[k] = v.toUpperCase();
  }
  if (Object.keys(tokens).length) next.tokens = tokens;

  const fields = [
    ["announcementEn", preset.announcement.en, 140],
    ["announcementAr", preset.announcement.ar, 140],
    ["greetingEn", preset.greeting.en, 40],
    ["greetingAr", preset.greeting.ar, 40],
  ] as const;
  for (const [k, def, max] of fields) {
    const v = text(data.get(k), max);
    if (v !== def) next[k] = v;
  }

  const lang = String(data.get("lang"));
  if (lang !== "en" && lang !== "ar" && lang !== "both") return { error: "choose the announcement language." };
  if (lang !== preset.lang) next.lang = lang;

  if (preset.id !== "signature") {
    const lead = Math.trunc(Number(data.get("leadDays")));
    if (!(lead >= 0 && lead <= 30)) return { error: "start early by 0 to 30 days.", field: "leadDays" };
    if (lead !== preset.leadDays) next.leadDays = lead;

    const from = text(data.get("customFrom"), 5);
    const to = text(data.get("customTo"), 5);
    if (from || to) {
      if (!validMonthDay(from) || !validMonthDay(to)) return { error: "custom dates must look like 12-01 (month-day), both filled.", field: "customFrom" };
      next.customFrom = from;
      next.customTo = to;
    }
  }

  const orn = data.get("ornament") === "on";
  const par = data.get("particles") === "on";
  if (orn !== (preset.ornament !== "none")) next.ornament = orn;
  if (par !== (preset.particles !== "none")) next.particles = par;

  const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined)) as SeasonCustom;
  const custom = { ...s.custom };
  if (Object.keys(clean).length) custom[id] = clean;
  else delete custom[id];
  setSetting("seasons", { ...s, custom });
  publish();
  return { ok: true, message: `“${preset.name}” saved and published.`, at: Date.now() };
}

export async function resetSeason(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(data.get("id"));
  const preset = presetById(id);
  if (!preset) return { error: "unknown theme." };
  const s = getSetting("seasons");
  const custom = { ...s.custom };
  const enabled = custom[id]?.enabled;
  delete custom[id];
  if (enabled === false) custom[id] = { enabled: false };
  setSetting("seasons", { ...s, custom });
  publish();
  return { ok: true, message: `“${preset.name}” is back to its original look.`, at: Date.now() };
}

export async function toggleSeason(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(data.get("id"));
  const preset = presetById(id);
  if (!preset || preset.id === "signature") return { error: "unknown theme." };
  const s = getSetting("seasons");
  const cur = s.custom[id] ?? {};
  const enabled = cur.enabled === false; // flip
  const nextCur: SeasonCustom = { ...cur, enabled: enabled ? undefined : false };
  const custom = { ...s.custom };
  const clean = Object.fromEntries(Object.entries(nextCur).filter(([, v]) => v !== undefined)) as SeasonCustom;
  if (Object.keys(clean).length) custom[id] = clean;
  else delete custom[id];
  setSetting("seasons", { ...s, custom });
  publish();
  return { ok: true, message: enabled ? `${preset.name} will switch on automatically.` : `${preset.name} is switched off.`, at: Date.now() };
}
