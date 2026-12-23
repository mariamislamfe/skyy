/**
 * Seasonal themes. Each one re-dresses the storefront chrome: buttons, accent, announcement bar,
 * header ornament and ambient particles. Product worlds keep their own palettes.
 */
export type Ornament = "none" | "lanterns" | "bunting" | "geometric" | "lights" | "eggs" | "bats" | "hearts" | "sparkle";
export type Particles = "none" | "stars" | "confetti" | "sparkles" | "snow" | "hearts" | "petals" | "bats";
export type ButtonShape = "pill" | "arch" | "sharp" | "soft" | "ticket";

export type SeasonTokens = {
  accent: string; // highlights, links, focus rings
  btnBg: string;
  btnInk: string;
  bar: string; // announcement bar background
  barInk: string;
};

export type Rule =
  | { type: "hijri"; month: number; from: number; to: number }
  | { type: "fixed"; from: string; to: string } // "MM-DD"
  | { type: "orthodoxEaster"; from: number; to: number } // days relative to Orthodox Easter Sunday
  | { type: "blackFriday"; from: number; to: number }; // days relative to Black Friday

export type SeasonPreset = {
  id: string;
  name: string;
  nameAr: string;
  mood: string;
  rule: Rule;
  leadDays: number; // start the campaign earlier
  priority: number; // wins when two seasons overlap
  tokens: SeasonTokens;
  shape: ButtonShape;
  ornament: Ornament;
  particles: Particles;
  greeting: { en: string; ar: string };
  announcement: { en: string; ar: string };
  lang: "en" | "ar" | "both";
};

export const DEFAULT_SEASON_ID = "signature";

export const SIGNATURE: SeasonPreset = {
  id: DEFAULT_SEASON_ID,
  name: "SKKY signature",
  nameAr: "الهوية الأساسية",
  mood: "the everyday SKKY look",
  rule: { type: "fixed", from: "01-01", to: "12-31" },
  leadDays: 0,
  priority: 0,
  tokens: { accent: "#141013", btnBg: "#141013", btnInk: "#FBF8F4", bar: "#141013", barInk: "#FBF8F4" },
  shape: "pill",
  ornament: "none",
  particles: "none",
  greeting: { en: "", ar: "" },
  announcement: { en: "free shipping on each order · estimated delivery 3–5 working days", ar: "" },
  lang: "en",
};

export const SEASON_PRESETS: SeasonPreset[] = [
  {
    id: "ramadan",
    name: "Ramadan",
    nameAr: "رمضان",
    mood: "midnight indigo, lantern gold, hanging fawanees",
    rule: { type: "hijri", month: 9, from: 1, to: 30 },
    leadDays: 3,
    priority: 70,
    tokens: { accent: "#C9962E", btnBg: "#1E1B45", btnInk: "#F6E7B8", bar: "#1E1B45", barInk: "#F6E7B8" },
    shape: "arch",
    ornament: "lanterns",
    particles: "stars",
    greeting: { en: "ramadan kareem", ar: "رمضان كريم" },
    announcement: { en: "ramadan kareem — gift someone a signature this month", ar: "رمضان كريم" },
    lang: "both",
  },
  {
    id: "eid-al-fitr",
    name: "Eid al-Fitr",
    nameAr: "عيد الفطر",
    mood: "kahk sugar, festive rose, confetti",
    rule: { type: "hijri", month: 10, from: 1, to: 3 },
    leadDays: 4,
    priority: 85,
    tokens: { accent: "#D9475F", btnBg: "#D9475F", btnInk: "#FFF8F2", bar: "#D9475F", barInk: "#FFF8F2" },
    shape: "pill",
    ornament: "bunting",
    particles: "confetti",
    greeting: { en: "eid mubarak", ar: "عيد مبارك" },
    announcement: { en: "eid mubarak — the eid gift edit is here", ar: "كل سنة وانتي طيبة" },
    lang: "both",
  },
  {
    id: "eid-al-adha",
    name: "Eid al-Adha",
    nameAr: "عيد الأضحى",
    mood: "deep emerald, gold geometry",
    rule: { type: "hijri", month: 12, from: 9, to: 13 },
    leadDays: 4,
    priority: 85,
    tokens: { accent: "#C7A24B", btnBg: "#0F5244", btnInk: "#F7EFD9", bar: "#0F5244", barInk: "#F7EFD9" },
    shape: "soft",
    ornament: "geometric",
    particles: "sparkles",
    greeting: { en: "eid al-adha mubarak", ar: "عيد أضحى مبارك" },
    announcement: { en: "eid al-adha mubarak — smell like the holiday", ar: "عيد أضحى مبارك" },
    lang: "both",
  },
  {
    id: "christmas",
    name: "Christmas",
    nameAr: "الكريسماس",
    mood: "noël red, snow, string lights",
    rule: { type: "fixed", from: "12-01", to: "01-07" },
    leadDays: 0,
    priority: 70,
    tokens: { accent: "#C8152F", btnBg: "#C8152F", btnInk: "#FFF7F3", bar: "#C8152F", barInk: "#FFF7F3" },
    shape: "pill",
    ornament: "lights",
    particles: "snow",
    greeting: { en: "merry christmas", ar: "ميري كريسماس" },
    announcement: { en: "mrs noël has entered the chat — christmas limited edition", ar: "" },
    lang: "en",
  },
  {
    id: "new-year",
    name: "New Year",
    nameAr: "رأس السنة",
    mood: "black tie, champagne sparkle",
    rule: { type: "fixed", from: "12-30", to: "01-02" },
    leadDays: 0,
    priority: 90,
    tokens: { accent: "#D8BC7A", btnBg: "#111111", btnInk: "#F4E6C4", bar: "#111111", barInk: "#F4E6C4" },
    shape: "sharp",
    ornament: "sparkle",
    particles: "sparkles",
    greeting: { en: "happy new year", ar: "سنة سعيدة" },
    announcement: { en: "new year, new signature", ar: "سنة سعيدة" },
    lang: "en",
  },
  {
    id: "valentines",
    name: "Valentine’s",
    nameAr: "عيد الحب",
    mood: "red lipstick, floating hearts",
    rule: { type: "fixed", from: "02-07", to: "02-14" },
    leadDays: 0,
    priority: 60,
    tokens: { accent: "#E0245E", btnBg: "#B0123F", btnInk: "#FFF0F4", bar: "#B0123F", barInk: "#FFF0F4" },
    shape: "pill",
    ornament: "hearts",
    particles: "hearts",
    greeting: { en: "be mine", ar: "عيد حب سعيد" },
    announcement: { en: "valentine’s: the gift that lingers", ar: "" },
    lang: "en",
  },
  {
    id: "mothers-day",
    name: "Mother’s Day",
    nameAr: "عيد الأم",
    mood: "soft lilac, falling petals",
    rule: { type: "fixed", from: "03-11", to: "03-21" },
    leadDays: 0,
    priority: 65,
    tokens: { accent: "#9C6ADE", btnBg: "#6E4BA8", btnInk: "#FBF6FF", bar: "#6E4BA8", barInk: "#FBF6FF" },
    shape: "soft",
    ornament: "none",
    particles: "petals",
    greeting: { en: "for mama", ar: "كل سنة وماما طيبة" },
    announcement: { en: "mother’s day — 21 march. her signature, wrapped.", ar: "كل سنة وماما طيبة" },
    lang: "both",
  },
  {
    id: "sham-el-nessim",
    name: "Sham El-Nessim",
    nameAr: "شم النسيم",
    mood: "pastel spring, painted eggs",
    rule: { type: "orthodoxEaster", from: 1, to: 1 },
    leadDays: 5,
    priority: 75,
    tokens: { accent: "#3BA776", btnBg: "#2F8F62", btnInk: "#FFFBEA", bar: "#2F8F62", barInk: "#FFFBEA" },
    shape: "pill",
    ornament: "eggs",
    particles: "petals",
    greeting: { en: "happy sham el-nessim", ar: "شم نسيم سعيد" },
    announcement: { en: "spring is in the air — and so is by the sea", ar: "شم نسيم سعيد" },
    lang: "both",
  },
  {
    id: "egyptian-valentine",
    name: "Egyptian Valentine’s",
    nameAr: "عيد الحب المصري",
    mood: "rose, hearts — 4 november",
    rule: { type: "fixed", from: "11-01", to: "11-04" },
    leadDays: 0,
    priority: 60,
    tokens: { accent: "#D6336C", btnBg: "#A61E4D", btnInk: "#FFF0F6", bar: "#A61E4D", barInk: "#FFF0F6" },
    shape: "pill",
    ornament: "hearts",
    particles: "hearts",
    greeting: { en: "egyptian valentine’s", ar: "عيد الحب المصري" },
    announcement: { en: "4 november — egyptian valentine’s", ar: "عيد حب سعيد" },
    lang: "both",
  },
  {
    id: "halloween",
    name: "Halloween",
    nameAr: "الهالوين",
    mood: "pumpkin orange, night purple, bats",
    rule: { type: "fixed", from: "10-24", to: "10-31" },
    leadDays: 0,
    priority: 60,
    tokens: { accent: "#FF7A1A", btnBg: "#FF7A1A", btnInk: "#160F1A", bar: "#160F1A", barInk: "#FFB070" },
    shape: "ticket",
    ornament: "bats",
    particles: "bats",
    greeting: { en: "spooky season", ar: "هالوين" },
    announcement: { en: "spooky season — smell too good to be scared", ar: "" },
    lang: "en",
  },
  {
    id: "black-friday",
    name: "Black Friday",
    nameAr: "البلاك فرايداي",
    mood: "all black, one loud color",
    rule: { type: "blackFriday", from: -7, to: 3 },
    leadDays: 0,
    priority: 80,
    tokens: { accent: "#C6F432", btnBg: "#0B0B0B", btnInk: "#C6F432", bar: "#0B0B0B", barInk: "#C6F432" },
    shape: "sharp",
    ornament: "none",
    particles: "none",
    greeting: { en: "black friday", ar: "بلاك فرايداي" },
    announcement: { en: "black friday is live", ar: "" },
    lang: "en",
  },
  {
    id: "summer",
    name: "Summer",
    nameAr: "الصيف",
    mood: "sun yellow, pool aqua",
    rule: { type: "fixed", from: "06-21", to: "08-31" },
    leadDays: 0,
    priority: 10,
    tokens: { accent: "#0FA3B8", btnBg: "#0B7285", btnInk: "#FFF9DB", bar: "#FFD43B", barInk: "#0B4A55" },
    shape: "pill",
    ornament: "none",
    particles: "none",
    greeting: { en: "summer, by the sea", ar: "صيف" },
    announcement: { en: "summer mode: on — fresh + creamy by the sea", ar: "" },
    lang: "en",
  },
];

export const ALL_SEASONS: SeasonPreset[] = [SIGNATURE, ...SEASON_PRESETS];

export function presetById(id: string): SeasonPreset | undefined {
  return ALL_SEASONS.find((s) => s.id === id);
}
