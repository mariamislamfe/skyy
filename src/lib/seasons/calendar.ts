/**
 * Date engine for seasonal themes. Works on "YYYY-MM-DD" strings in Cairo local time.
 * - Hijri dates (Ramadan, Eids) come from the Umm al-Qura calendar via Intl, plus an
 *   adjustable offset because Egypt's moon sighting can differ by a day.
 * - Sham El-Nessim is the Monday after Orthodox (Coptic) Easter.
 */
import type { Rule, SeasonPreset } from "./presets";

export type Ymd = string;

const DAY = 86400_000;
const toUTC = (d: Ymd) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const fromUTC = (t: number): Ymd => new Date(t).toISOString().slice(0, 10);
export const addDays = (d: Ymd, n: number): Ymd => fromUTC(toUTC(d) + n * DAY);
export const diffDays = (a: Ymd, b: Ymd) => Math.round((toUTC(a) - toUTC(b)) / DAY);

export function todayInCairo(now = new Date()): Ymd {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

let hijriFmt: Intl.DateTimeFormat | null = null;
function hijriOf(d: Ymd): { month: number; day: number; year: number } {
  hijriFmt ??= new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", day: "numeric", month: "numeric", year: "numeric" });
  const parts = hijriFmt.formatToParts(new Date(toUTC(d)));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { month: get("month"), day: get("day"), year: get("year") };
}

/** Orthodox Easter (Meeus Julian algorithm), converted to Gregorian (valid 1900–2099). */
export function orthodoxEaster(year: number): Ymd {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  const julian = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return addDays(julian, 13);
}

export function blackFriday(year: number): Ymd {
  const nov1 = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 = Sunday
  const firstThursday = 1 + ((4 - nov1 + 7) % 7);
  return `${year}-11-${String(firstThursday + 21 + 1).padStart(2, "0")}`;
}

export type Window = { start: Ymd; end: Ymd };

/** All windows of a rule that touch the given Gregorian year (core dates, without lead days). */
export function windowsForRule(rule: Rule, year: number, hijriOffset = 0): Window[] {
  switch (rule.type) {
    case "fixed": {
      const crosses = rule.to < rule.from; // e.g. 12-01 → 01-07
      const out: Window[] = [];
      for (const y of [year - 1, year]) {
        const start = `${y}-${rule.from}`;
        const end = `${crosses ? y + 1 : y}-${rule.to}`;
        if (end.slice(0, 4) >= String(year) && start.slice(0, 4) <= String(year)) out.push({ start, end });
      }
      return out;
    }
    case "orthodoxEaster": {
      const e = orthodoxEaster(year);
      return [{ start: addDays(e, rule.from), end: addDays(e, rule.to) }];
    }
    case "blackFriday": {
      const bf = blackFriday(year);
      return [{ start: addDays(bf, rule.from), end: addDays(bf, rule.to) }];
    }
    case "hijri": {
      const out: Window[] = [];
      let cur: Window | null = null;
      // scan the year with a margin so windows spanning New Year are complete
      for (let d = `${year - 1}-12-01`; d <= `${year + 1}-01-31`; d = addDays(d, 1)) {
        const h = hijriOf(addDays(d, -hijriOffset));
        const inside = h.month === rule.month && h.day >= rule.from && h.day <= rule.to;
        if (inside && !cur) cur = { start: d, end: d };
        else if (inside && cur) cur.end = d;
        else if (!inside && cur) {
          out.push(cur);
          cur = null;
        }
      }
      if (cur) out.push(cur);
      return out.filter((w) => w.end.slice(0, 4) >= String(year) && w.start.slice(0, 4) <= String(year));
    }
  }
}

export type SeasonOverride = {
  enabled?: boolean;
  leadDays?: number;
  customFrom?: string; // "MM-DD" — replaces the rule with a fixed range
  customTo?: string;
};

export type ScheduledWindow = { id: string; start: Ymd; end: Ymd; coreStart: Ymd; priority: number };

export function scheduleFor(
  presets: SeasonPreset[],
  year: number,
  overrides: Record<string, SeasonOverride>,
  hijriOffset: number
): ScheduledWindow[] {
  const out: ScheduledWindow[] = [];
  for (const p of presets) {
    const o = overrides[p.id] ?? {};
    if (o.enabled === false) continue;
    const rule: Rule =
      o.customFrom && o.customTo && /^\d{2}-\d{2}$/.test(o.customFrom) && /^\d{2}-\d{2}$/.test(o.customTo)
        ? { type: "fixed", from: o.customFrom, to: o.customTo }
        : p.rule;
    const lead = Math.max(0, Math.min(30, o.leadDays ?? p.leadDays));
    for (const w of windowsForRule(rule, year, hijriOffset)) {
      out.push({ id: p.id, start: addDays(w.start, -lead), end: w.end, coreStart: w.start, priority: p.priority });
    }
  }
  return out;
}

/** The season that should be live on `day`, or null for the signature look. */
export function seasonOn(day: Ymd, presets: SeasonPreset[], overrides: Record<string, SeasonOverride>, hijriOffset: number): string | null {
  const year = +day.slice(0, 4);
  const candidates = [...scheduleFor(presets, year, overrides, hijriOffset), ...scheduleFor(presets, year + 1, overrides, hijriOffset)]
    .filter((w) => w.start <= day && day <= w.end)
    .sort((a, b) => b.priority - a.priority);
  return candidates[0]?.id ?? null;
}

/** Next windows from `day` onward (for the dashboard timeline), deduplicated and sorted. */
export function upcoming(day: Ymd, presets: SeasonPreset[], overrides: Record<string, SeasonOverride>, hijriOffset: number, horizonDays = 380) {
  const year = +day.slice(0, 4);
  const until = addDays(day, horizonDays);
  const seen = new Set<string>();
  return [...scheduleFor(presets, year, overrides, hijriOffset), ...scheduleFor(presets, year + 1, overrides, hijriOffset)]
    .filter((w) => w.end >= day && w.start <= until)
    .filter((w) => {
      const k = w.id + w.start;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => (a.start < b.start ? -1 : 1));
}
