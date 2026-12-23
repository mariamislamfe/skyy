import "server-only";
import { db } from "./db";
import { ALL_SEASONS, SEASON_PRESETS, SIGNATURE, presetById, type SeasonPreset, type SeasonTokens } from "./seasons/presets";
import { seasonOn, todayInCairo, type SeasonOverride } from "./seasons/calendar";

export type StoreSettings = {
  shippingFee: number; // piasters; 0 = free shipping
  deliveryText: string;
  instagram: string;
  whatsapp: string;
};

export type PixelSettings = { meta: string[]; tiktok: string[] };

export type SeasonCustom = SeasonOverride & {
  tokens?: Partial<SeasonTokens>;
  announcementEn?: string;
  announcementAr?: string;
  greetingEn?: string;
  greetingAr?: string;
  lang?: "en" | "ar" | "both";
  ornament?: boolean; // show header ornament
  particles?: boolean; // show ambient particles
};

export type SeasonSettings = {
  mode: "auto" | "manual" | "off";
  manual: string; // preset id when mode = manual
  hijriOffset: number; // -2..2
  custom: Record<string, SeasonCustom>;
};

const DEFAULTS = {
  store: {
    shippingFee: 0,
    deliveryText: "estimated delivery: 3 – 5 working days",
    instagram: "https://www.instagram.com/theskky.co",
    whatsapp: "",
  } satisfies StoreSettings,
  pixels: { meta: [], tiktok: [] } satisfies PixelSettings,
  seasons: { mode: "auto", manual: "christmas", hijriOffset: 0, custom: {} } satisfies SeasonSettings,
};

type Key = keyof typeof DEFAULTS;
type ValueOf<K extends Key> = K extends "store" ? StoreSettings : K extends "pixels" ? PixelSettings : SeasonSettings;

export function getSetting<K extends Key>(key: K): ValueOf<K> {
  const row = db().prepare("SELECT value_json FROM settings WHERE key = ?").get(key) as { value_json: string } | undefined;
  const base = DEFAULTS[key] as unknown as ValueOf<K>;
  if (!row) return structuredClone(base);
  try {
    return { ...base, ...JSON.parse(row.value_json) } as ValueOf<K>;
  } catch {
    return structuredClone(base);
  }
}

export function setSetting<K extends Key>(key: K, value: ValueOf<K>) {
  db()
    .prepare("INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json")
    .run(key, JSON.stringify(value));
}

/** A preset with the team's edits applied — what the storefront actually renders. */
export type ResolvedSeason = Omit<SeasonPreset, "rule"> & { showOrnament: boolean; showParticles: boolean };

export function applyCustom(preset: SeasonPreset, c: SeasonCustom = {}): ResolvedSeason {
  const { rule: _rule, ...rest } = preset;
  void _rule;
  return {
    ...rest,
    tokens: { ...preset.tokens, ...(c.tokens ?? {}) },
    announcement: { en: c.announcementEn ?? preset.announcement.en, ar: c.announcementAr ?? preset.announcement.ar },
    greeting: { en: c.greetingEn ?? preset.greeting.en, ar: c.greetingAr ?? preset.greeting.ar },
    lang: c.lang ?? preset.lang,
    showOrnament: c.ornament ?? preset.ornament !== "none",
    showParticles: c.particles ?? preset.particles !== "none",
  };
}

export function activeSeasonId(s: SeasonSettings = getSetting("seasons"), day = todayInCairo()): string {
  if (s.mode === "off") return SIGNATURE.id;
  if (s.mode === "manual") return presetById(s.manual)?.id ?? SIGNATURE.id;
  return seasonOn(day, SEASON_PRESETS, s.custom, s.hijriOffset) ?? SIGNATURE.id;
}

export function resolvedSeason(id?: string): ResolvedSeason {
  const s = getSetting("seasons");
  const preset = presetById(id ?? activeSeasonId(s)) ?? SIGNATURE;
  return applyCustom(preset, s.custom[preset.id]);
}

export function allResolvedSeasons(): ResolvedSeason[] {
  const s = getSetting("seasons");
  return ALL_SEASONS.map((p) => applyCustom(p, s.custom[p.id]));
}
