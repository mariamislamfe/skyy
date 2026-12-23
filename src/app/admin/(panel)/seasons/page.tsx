import { getSetting, allResolvedSeasons, activeSeasonId } from "@/lib/settings";
import { ALL_SEASONS, SEASON_PRESETS, SIGNATURE, type Rule } from "@/lib/seasons/presets";
import { scheduleFor, seasonOn, todayInCairo, upcoming } from "@/lib/seasons/calendar";
import { SeasonsManager, type SeasonCard } from "@/components/admin/SeasonsManager";
import { resetSeason, saveSeason, saveSeasonMode, toggleSeason } from "./actions";

export const metadata = { title: "seasons & themes" };

const HIJRI = ["Muharram", "Safar", "Rabi I", "Rabi II", "Jumada I", "Jumada II", "Rajab", "Sha‘ban", "Ramadan", "Shawwal", "Dhu al-Qa‘dah", "Dhu al-Hijjah"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const md = (s: string) => `${MONTHS[+s.slice(0, 2) - 1]} ${+s.slice(3)}`;

function ruleLabel(r: Rule): string {
  switch (r.type) {
    case "hijri":
      return `${r.from}–${r.to} ${HIJRI[r.month - 1]} (hijri calendar, moves every year)`;
    case "fixed":
      return r.from === "01-01" && r.to === "12-31" ? "all year" : `${md(r.from)} → ${md(r.to)} every year`;
    case "orthodoxEaster":
      return "the day after Coptic Easter (moves every year)";
    case "blackFriday":
      return "the week around Black Friday (moves every year)";
  }
}

export default function SeasonsPage() {
  const s = getSetting("seasons");
  const today = todayInCairo();
  const year = +today.slice(0, 4);
  const resolved = allResolvedSeasons();
  const activeId = activeSeasonId(s, today);
  const autoId = seasonOn(today, SEASON_PRESETS, s.custom, s.hijriOffset) ?? SIGNATURE.id;
  // windows even for switched-off themes, so the card can still show its dates
  const allOn = Object.fromEntries(Object.entries(s.custom).map(([k, v]) => [k, { ...v, enabled: true }]));
  const windows = [...scheduleFor(SEASON_PRESETS, year, allOn, s.hijriOffset), ...scheduleFor(SEASON_PRESETS, year + 1, allOn, s.hijriOffset)].sort((a, b) =>
    a.start < b.start ? -1 : 1
  );

  const cards: SeasonCard[] = ALL_SEASONS.map((p) => {
    const r = resolved.find((x) => x.id === p.id)!;
    const c = s.custom[p.id] ?? {};
    const next = windows.find((w) => w.id === p.id && w.end >= today) ?? null;
    return {
      id: p.id,
      name: p.name,
      nameAr: p.nameAr,
      mood: p.mood,
      tokens: r.tokens,
      defaults: p.tokens,
      shape: p.shape,
      ornament: p.ornament,
      particles: p.particles,
      announcement: r.announcement,
      defaultAnnouncement: p.announcement,
      greeting: r.greeting,
      defaultGreeting: p.greeting,
      lang: r.lang,
      showOrnament: r.showOrnament,
      showParticles: r.showParticles,
      enabled: c.enabled !== false,
      leadDays: c.leadDays ?? p.leadDays,
      customFrom: c.customFrom ?? "",
      customTo: c.customTo ?? "",
      ruleLabel: c.customFrom && c.customTo ? `${md(c.customFrom)} → ${md(c.customTo)} (your custom dates)` : ruleLabel(p.rule),
      next: next ? { start: next.start, end: next.end, coreStart: next.coreStart } : null,
      customised: Object.keys(c).some((k) => k !== "enabled"),
    };
  });

  const timeline = upcoming(today, SEASON_PRESETS, s.custom, s.hijriOffset, 365).map((w) => ({ id: w.id, start: w.start, end: w.end, coreStart: w.coreStart }));

  return (
    <SeasonsManager
      mode={s.mode}
      manual={s.manual}
      hijriOffset={s.hijriOffset}
      today={today}
      activeId={activeId}
      autoId={autoId}
      cards={cards}
      timeline={timeline}
      actions={{ saveSeasonMode, saveSeason, resetSeason, toggleSeason }}
    />
  );
}
