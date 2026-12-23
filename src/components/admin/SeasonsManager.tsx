"use client";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import type { ButtonShape, Ornament, Particles, SeasonTokens } from "@/lib/seasons/presets";
import { seasonVars } from "@/lib/seasons/vars";
import { Notice, Submit, type FormAction, type FormState } from "./forms";

export type SeasonCard = {
  id: string;
  name: string;
  nameAr: string;
  mood: string;
  tokens: SeasonTokens;
  defaults: SeasonTokens;
  shape: ButtonShape;
  ornament: Ornament;
  particles: Particles;
  announcement: { en: string; ar: string };
  defaultAnnouncement: { en: string; ar: string };
  greeting: { en: string; ar: string };
  defaultGreeting: { en: string; ar: string };
  lang: "en" | "ar" | "both";
  showOrnament: boolean;
  showParticles: boolean;
  enabled: boolean;
  leadDays: number;
  customFrom: string;
  customTo: string;
  ruleLabel: string;
  next: { start: string; end: string; coreStart: string } | null;
  customised: boolean;
};

type Win = { id: string; start: string; end: string; coreStart: string };
type Actions = { saveSeasonMode: FormAction; saveSeason: FormAction; resetSeason: FormAction; toggleSeason: FormAction };

const DAY = 86400000;
const toUTC = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const days = (a: string, b: string) => Math.round((toUTC(a) - toUTC(b)) / DAY);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const nice = (d: string) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]}`;
const niceY = (d: string) => `${nice(d)} ${d.slice(0, 4)}`;

const ORNAMENT_LABEL: Record<Ornament, string> = {
  none: "no ornament",
  lanterns: "hanging fawanees",
  bunting: "festive bunting",
  geometric: "gold geometry",
  lights: "string lights",
  eggs: "coloured eggs",
  bats: "flying bats",
  hearts: "hearts",
  sparkle: "sparkles",
};
const PARTICLE_LABEL: Record<Particles, string> = {
  none: "no particles",
  stars: "twinkling stars",
  confetti: "confetti",
  sparkles: "sparkles",
  snow: "snow",
  hearts: "floating hearts",
  petals: "petals",
  bats: "bats",
};

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string) {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return 21;
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** The real storefront button + bar styles, scoped to one season. */
function Preview({ id, shape, tokens, announcement, lang, big = false }: { id: string; shape: ButtonShape; tokens: SeasonTokens; announcement: { en: string; ar: string }; lang: string; big?: boolean }) {
  const text = lang === "ar" ? announcement.ar || announcement.en : lang === "both" && announcement.ar ? `${announcement.en} · ${announcement.ar}` : announcement.en;
  return (
    <div className="sz-prev" data-season={id} data-shape={shape} data-big={big} style={seasonVars({ tokens }) as React.CSSProperties}>
      <div className="sz-prev__bar" dir="auto">
        {text || "—"}
      </div>
      <div className="sz-prev__page">
        <span className="wordmark sz-prev__logo">SKKY</span>
        <span className="sz-prev__accent" />
        <span className="btn btn--sm sz-prev__btn" aria-hidden="true">
          add to bag <span className="price">· LE 390</span>
        </span>
      </div>
    </div>
  );
}

export function SeasonsManager({
  mode,
  manual,
  hijriOffset,
  today,
  activeId,
  autoId,
  cards,
  timeline,
  actions,
}: {
  mode: "auto" | "manual" | "off";
  manual: string;
  hijriOffset: number;
  today: string;
  activeId: string;
  autoId: string;
  cards: SeasonCard[];
  timeline: Win[];
  actions: Actions;
}) {
  const byId = useMemo(() => Object.fromEntries(cards.map((c) => [c.id, c])), [cards]);
  const active = byId[activeId] ?? cards[0];
  const [editing, setEditing] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState(activeId);
  const [livePreview, setLivePreview] = useState(false);
  const seasons = cards.filter((c) => c.id !== "signature");
  const signature = byId["signature"];

  const why =
    mode === "off"
      ? "seasonal themes are paused — the signature look is always on."
      : mode === "manual"
        ? `pinned by you. it stays live until you switch back to automatic.`
        : active.id === "signature"
          ? `no occasion today — the signature look is on. next up: ${timeline[0] ? `${byId[timeline[0].id]?.name} on ${nice(timeline[0].start)}` : "—"}.`
          : `automatic — ${active.name} runs ${active.next ? `${nice(active.next.start)} → ${nice(active.next.end)}` : "today"}.`;

  return (
    <div className="sz">
      <header className="adm-head">
        <p className="label">seasons &amp; themes</p>
        <h1 className="display adm-title">
          the store <em>dresses up</em> for every occasion
        </h1>
        <p className="muted adm-lead">
          buttons, colours, the announcement bar, a header ornament and ambient particles change with ramadan, the eids, christmas, sham el-nessim,
          halloween and more. product worlds keep their own palettes. changes go live on the store within seconds.
        </p>
      </header>

      {/* ── live now ───────────────────────────────── */}
      <section className="sz-live adm-card" aria-labelledby="sz-live-t">
        <div className="sz-live__info">
          <p className="label">live on the store now</p>
          <h2 id="sz-live-t" className="display sz-live__name">
            {active.name} <span className="ar sz-live__ar">{active.nameAr}</span>
          </h2>
          <p className="muted">{why}</p>
          <Preview id={active.id} shape={active.shape} tokens={active.tokens} announcement={active.announcement} lang={active.lang} big />
          <ModeForm action={actions.saveSeasonMode} mode={mode} manual={manual} hijriOffset={hijriOffset} cards={cards} autoName={byId[autoId]?.name ?? "signature"} />
        </div>
        <div className="sz-live__frame">
          <div className="sz-frame__bar">
            <label htmlFor="sz-prev-pick" className="label">
              preview
            </label>
            <select id="sz-prev-pick" className="select select--sm" value={previewId} onChange={(e) => setPreviewId(e.target.value)}>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <a className="adm-link" href={`/?season=${previewId}`} target="_blank" rel="noopener noreferrer">
              open ↗
            </a>
          </div>
          <div className="sz-frame">
            {livePreview ? (
              <iframe key={previewId} src={`/?season=${previewId}`} title={`store preview: ${byId[previewId]?.name}`} loading="lazy" />
            ) : (
              <button className="sz-frame__load" onClick={() => setLivePreview(true)}>
                <span className="display italic">load the live store preview</span>
                <span className="muted">exactly what customers see, with ornaments and particles</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── timeline ───────────────────────────────── */}
      <Timeline today={today} timeline={timeline} byId={byId} />

      {/* ── cards ───────────────────────────────── */}
      <section aria-labelledby="sz-all-t">
        <div className="adm-section-head">
          <h2 id="sz-all-t" className="adm-h2">
            all occasions
          </h2>
          <p className="muted">switch a theme off, change its colours and words, or move its dates. hijri and easter dates are calculated every year.</p>
        </div>
        <ul className="sz-grid">
          {seasons.map((c) => (
            <SeasonCardView
              key={c.id}
              c={c}
              today={today}
              live={c.id === activeId}
              toggle={actions.toggleSeason}
              onEdit={() => setEditing(c.id)}
              onPreview={() => {
                setPreviewId(c.id);
                setLivePreview(true);
                document.querySelector(".sz-live")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          ))}
          {signature && (
            <li className="sz-card sz-card--sig" data-live={activeId === "signature"}>
              <Preview id="signature" shape={signature.shape} tokens={signature.tokens} announcement={signature.announcement} lang={signature.lang} />
              <div className="sz-card__body">
                <h3 className="sz-card__name">
                  {signature.name} <span className="ar">{signature.nameAr}</span>
                </h3>
                <p className="sz-card__when muted">the everyday look, on whenever no occasion is running.</p>
                <div className="sz-card__actions">
                  <button className="btn btn--sm btn--ghost" onClick={() => setEditing("signature")}>
                    customise
                  </button>
                </div>
              </div>
            </li>
          )}
        </ul>
      </section>

      {editing && byId[editing] && <Editor key={editing} c={byId[editing]} onClose={() => setEditing(null)} save={actions.saveSeason} reset={actions.resetSeason} />}
    </div>
  );
}

function ModeForm({ action, mode, manual, hijriOffset, cards, autoName }: { action: FormAction; mode: string; manual: string; hijriOffset: number; cards: SeasonCard[]; autoName: string }) {
  const [state, formAction] = useActionState(action, {} as FormState);
  const [m, setM] = useState(mode);
  return (
    <form action={formAction} className="sz-mode">
      <fieldset className="seg" aria-label="how themes switch">
        {(
          [
            ["auto", "automatic", `follows the calendar (today: ${autoName})`],
            ["manual", "pin a theme", "keep one theme live"],
            ["off", "signature only", "pause all seasonal themes"],
          ] as const
        ).map(([v, label, hint]) => (
          <label key={v} className="seg__opt" data-on={m === v}>
            <input type="radio" name="mode" value={v} checked={m === v} onChange={() => setM(v)} className="sr-only" />
            <span className="seg__label">{label}</span>
            <span className="seg__hint">{hint}</span>
          </label>
        ))}
      </fieldset>
      <div className="sz-mode__row">
        {m === "manual" && (
          <div className="field">
            <label htmlFor="sz-manual">theme to pin</label>
            <select id="sz-manual" name="manual" className="select" defaultValue={manual}>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="sz-hijri">hijri adjustment</label>
          <select id="sz-hijri" name="hijriOffset" className="select" defaultValue={String(hijriOffset)}>
            <option value="-2">2 days earlier</option>
            <option value="-1">1 day earlier</option>
            <option value="0">as calculated</option>
            <option value="1">1 day later</option>
            <option value="2">2 days later</option>
          </select>
          <span className="field__hint">if the moon sighting moves ramadan or eid by a day, adjust it here.</span>
        </div>
        <Submit>save</Submit>
      </div>
      <Notice state={state} />
    </form>
  );
}

function Timeline({ today, timeline, byId }: { today: string; timeline: Win[]; byId: Record<string, SeasonCard> }) {
  const start = today.slice(0, 8) + "01";
  const total = 365;
  const pct = (d: string) => Math.max(0, Math.min(100, (days(d, start) / total) * 100));
  // greedy lanes so overlapping occasions don't cover each other
  const lanes: string[] = [];
  const placed = timeline.map((w) => {
    let lane = lanes.findIndex((end) => end < w.start);
    if (lane === -1) {
      lane = lanes.length;
      lanes.push(w.end);
    } else lanes[lane] = w.end;
    return { ...w, lane };
  });
  const months = Array.from({ length: 12 }, (_, i) => {
    const y = +start.slice(0, 4) + Math.floor((+start.slice(5, 7) - 1 + i) / 12);
    const m = ((+start.slice(5, 7) - 1 + i) % 12) + 1;
    const d = `${y}-${String(m).padStart(2, "0")}-01`;
    return { d, label: MONTHS[m - 1], left: pct(d) };
  });
  const upcomingList = timeline.slice(0, 6);

  return (
    <section className="sz-time adm-card" aria-labelledby="sz-time-t">
      <div className="adm-section-head">
        <h2 id="sz-time-t" className="adm-h2">
          the next 12 months
        </h2>
        <p className="muted">dates are calculated automatically, including the hijri and coptic calendars.</p>
      </div>
      <div className="sz-time__track" style={{ "--lanes": Math.max(1, lanes.length) } as React.CSSProperties} aria-hidden="true">
        {months.map((m) => (
          <span key={m.d} className="sz-time__month" style={{ insetInlineStart: `${m.left}%` }}>
            {m.label}
          </span>
        ))}
        {placed.map((w) => {
          const c = byId[w.id];
          if (!c) return null;
          const left = pct(w.start);
          const width = Math.max(0.6, pct(w.end) - left + 100 / total);
          return (
            <span
              key={w.id + w.start}
              className="sz-time__bar"
              title={`${c.name}: ${niceY(w.start)} → ${niceY(w.end)}`}
              style={{ insetInlineStart: `${left}%`, width: `${width}%`, top: `calc(28px + ${w.lane} * 26px)`, background: c.tokens.btnBg, color: c.tokens.btnInk }}
            >
              <span>{c.name}</span>
            </span>
          );
        })}
        <span className="sz-time__today" style={{ insetInlineStart: `${pct(today)}%` }}>
          <span>today</span>
        </span>
      </div>
      <ol className="sz-next">
        {upcomingList.map((w) => {
          const c = byId[w.id];
          if (!c) return null;
          const inDays = days(w.start, today);
          return (
            <li key={w.id + w.start}>
              <span className="sz-next__dot" style={{ background: c.tokens.btnBg }} />
              <span className="sz-next__name">{c.name}</span>
              <span className="muted">
                {nice(w.start)} → {nice(w.end)}
              </span>
              <span className="sz-next__when">{inDays <= 0 ? "live now" : inDays === 1 ? "tomorrow" : `in ${inDays} days`}</span>
            </li>
          );
        })}
        {upcomingList.length === 0 && <li className="muted">no occasions switched on.</li>}
      </ol>
    </section>
  );
}

function SeasonCardView({ c, today, live, toggle, onEdit, onPreview }: { c: SeasonCard; today: string; live: boolean; toggle: FormAction; onEdit: () => void; onPreview: () => void }) {
  const [state, formAction] = useActionState(toggle, {} as FormState);
  const inDays = c.next ? days(c.next.start, today) : null;
  const when = !c.enabled
    ? "switched off"
    : live
      ? `live now · until ${nice(c.next?.end ?? today)}`
      : c.next
        ? `${nice(c.next.start)} → ${nice(c.next.end)} · ${inDays === 1 ? "tomorrow" : `in ${inDays} days`}`
        : "not scheduled";
  return (
    <li className="sz-card" data-live={live} data-off={!c.enabled}>
      <Preview id={c.id} shape={c.shape} tokens={c.tokens} announcement={c.announcement} lang={c.lang} />
      <div className="sz-card__body">
        <div className="sz-card__top">
          <h3 className="sz-card__name">
            {c.name} <span className="ar">{c.nameAr}</span>
          </h3>
          <form action={formAction}>
            <input type="hidden" name="id" value={c.id} />
            <button className={`switch`} role="switch" aria-checked={c.enabled} aria-label={`${c.name} ${c.enabled ? "on" : "off"}`}>
              <span />
            </button>
          </form>
        </div>
        <p className="sz-card__when">{when}</p>
        <p className="sz-card__rule muted">{c.ruleLabel}</p>
        <p className="sz-card__mood muted">
          {c.showOrnament ? ORNAMENT_LABEL[c.ornament] : "no ornament"} · {c.showParticles ? PARTICLE_LABEL[c.particles] : "no particles"} · {c.shape} buttons
        </p>
        {c.customised && <p className="sz-card__tag">customised</p>}
        <div className="sz-card__actions">
          <button className="btn btn--sm btn--ghost" onClick={onEdit}>
            customise
          </button>
          <button className="adm-link" onClick={onPreview}>
            preview
          </button>
        </div>
        <Notice state={state} />
      </div>
    </li>
  );
}

function Editor({ c, onClose, save, reset }: { c: SeasonCard; onClose: () => void; save: FormAction; reset: FormAction }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tokens, setTokens] = useState<SeasonTokens>(c.tokens);
  const [ann, setAnn] = useState(c.announcement);
  const [lang, setLang] = useState(c.lang);
  const [state, formAction] = useActionState(save, {} as FormState);
  // after a reset, put the editor's live preview back to the original look too
  const resetAndSync: FormAction = async (prev, data) => {
    const r = await reset(prev, data);
    if (r.ok) {
      setTokens(c.defaults);
      setAnn(c.defaultAnnouncement);
    }
    return r;
  };
  const [resetState, resetAction] = useActionState(resetAndSync, {} as FormState);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const onCancel = () => onClose();
    d?.addEventListener("close", onCancel);
    return () => d?.removeEventListener("close", onCancel);
  }, [onClose]);

  const btnContrast = contrast(tokens.btnBg, tokens.btnInk);
  const barContrast = contrast(tokens.bar, tokens.barInk);
  const sig = c.id === "signature";
  const fields: [keyof SeasonTokens, string][] = [
    ["btnBg", "button"],
    ["btnInk", "button text"],
    ["bar", "announcement bar"],
    ["barInk", "bar text"],
    ["accent", "accent"],
  ];

  return (
    <dialog ref={ref} className="sz-dialog" aria-labelledby="sz-ed-t">
      <div className="sz-dialog__head">
        <div>
          <p className="label">customise</p>
          <h2 id="sz-ed-t" className="display sz-dialog__title">
            {c.name} <span className="ar">{c.nameAr}</span>
          </h2>
          <p className="muted">{c.mood}</p>
        </div>
        <button className="adm-link" onClick={() => ref.current?.close()} aria-label="close">
          close ✕
        </button>
      </div>
      <Preview id={c.id} shape={c.shape} tokens={tokens} announcement={ann} lang={lang} big />

      <form action={formAction} className="adm-form sz-edit">
        <input type="hidden" name="id" value={c.id} />
        <fieldset>
          <legend className="label">colours</legend>
          <div className="sz-colors">
            {fields.map(([k, label]) => (
              <label key={k} className="sz-color">
                <input type="color" name={`t_${k}`} value={tokens[k]} onChange={(e) => setTokens((t) => ({ ...t, [k]: e.target.value }))} />
                <span>{label}</span>
                <code>{tokens[k].toUpperCase()}</code>
              </label>
            ))}
          </div>
          {(btnContrast < 4.5 || barContrast < 4.5) && (
            <p className="notice notice--err">
              low contrast ({btnContrast < 4.5 ? `button ${btnContrast.toFixed(1)}:1` : ""}
              {btnContrast < 4.5 && barContrast < 4.5 ? ", " : ""}
              {barContrast < 4.5 ? `bar ${barContrast.toFixed(1)}:1` : ""}) — text may be hard to read. aim for 4.5:1 or more.
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend className="label">words</legend>
          <div className="field">
            <label htmlFor="ed-ann-en">announcement bar (english)</label>
            <input id="ed-ann-en" name="announcementEn" className="input" maxLength={140} value={ann.en} onChange={(e) => setAnn((a) => ({ ...a, en: e.target.value }))} />
          </div>
          <div className="field">
            <label htmlFor="ed-ann-ar">announcement bar (arabic)</label>
            <input id="ed-ann-ar" name="announcementAr" className="input ar" dir="rtl" lang="ar" maxLength={140} value={ann.ar} onChange={(e) => setAnn((a) => ({ ...a, ar: e.target.value }))} />
          </div>
          <div className="sz-two">
            <div className="field">
              <label htmlFor="ed-gr-en">greeting stamp (english)</label>
              <input id="ed-gr-en" name="greetingEn" className="input" maxLength={40} defaultValue={c.greeting.en} />
            </div>
            <div className="field">
              <label htmlFor="ed-gr-ar">greeting stamp (arabic)</label>
              <input id="ed-gr-ar" name="greetingAr" className="input ar" dir="rtl" lang="ar" maxLength={40} defaultValue={c.greeting.ar} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ed-lang">show the announcement in</label>
            <select id="ed-lang" name="lang" className="select" value={lang} onChange={(e) => setLang(e.target.value as SeasonCard["lang"])}>
              <option value="en">english</option>
              <option value="ar">arabic</option>
              <option value="both">both</option>
            </select>
          </div>
        </fieldset>

        {!sig && (
          <fieldset>
            <legend className="label">when</legend>
            <p className="muted sz-edit__rule">automatic dates: {c.ruleLabel}</p>
            <div className="sz-two">
              <div className="field">
                <label htmlFor="ed-lead">start early by (days)</label>
                <input id="ed-lead" name="leadDays" type="number" min={0} max={30} className="input" defaultValue={c.leadDays} />
                <span className="field__hint">campaigns usually start a few days before the occasion.</span>
              </div>
              <div className="field">
                <span className="field__label">custom dates (optional)</span>
                <div className="sz-dates">
                  <input name="customFrom" className="input ltr" dir="ltr" placeholder="MM-DD" pattern="\d{2}-\d{2}" maxLength={5} defaultValue={c.customFrom} aria-label="custom start, month-day" />
                  <span>→</span>
                  <input name="customTo" className="input ltr" dir="ltr" placeholder="MM-DD" pattern="\d{2}-\d{2}" maxLength={5} defaultValue={c.customTo} aria-label="custom end, month-day" />
                </div>
                <span className="field__hint">leave empty to follow the calendar. fixed dates don’t move with the moon.</span>
              </div>
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="label">atmosphere</legend>
          <label className="check">
            <input type="checkbox" name="ornament" defaultChecked={c.showOrnament} disabled={c.ornament === "none"} />
            <span>header ornament — {ORNAMENT_LABEL[c.ornament]}</span>
          </label>
          <label className="check">
            <input type="checkbox" name="particles" defaultChecked={c.showParticles} disabled={c.particles === "none"} />
            <span>ambient particles — {PARTICLE_LABEL[c.particles]} (never shown to visitors who prefer reduced motion)</span>
          </label>
        </fieldset>

        <div className="sz-edit__foot">
          <Submit className="btn">save &amp; publish</Submit>
          <a className="adm-link" href={`/?season=${c.id}`} target="_blank" rel="noopener noreferrer">
            preview on the store ↗
          </a>
        </div>
        <Notice state={state} />
      </form>
      {c.customised && (
        <form action={resetAction} className="sz-reset" onSubmit={(e) => !window.confirm(`reset ${c.name} to its original look?`) && e.preventDefault()}>
          <input type="hidden" name="id" value={c.id} />
          <Submit className="adm-link" pendingText="resetting…">
            reset to original
          </Submit>
          <Notice state={resetState} />
        </form>
      )}
    </dialog>
  );
}
