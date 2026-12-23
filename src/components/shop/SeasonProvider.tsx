"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ResolvedSeason } from "@/lib/settings";
import { seasonVars } from "@/lib/seasons/vars";

type Ctx = { season: ResolvedSeason; previewing: boolean };
const SeasonContext = createContext<Ctx | null>(null);

/**
 * Holds the live season. The server renders the scheduled one; `?season=<id>` (used by the
 * dashboard's "preview" button) swaps it client-side without touching what customers see.
 */
export function SeasonProvider({ initial, children }: { initial: ResolvedSeason; children: React.ReactNode }) {
  const [season, setSeason] = useState(initial);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("season") || sessionStorage.getItem("skky_season_preview");
    if (!id || id === initial.id) return;
    fetch(`/api/seasons/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((s: ResolvedSeason | null) => {
        if (!s) return;
        sessionStorage.setItem("skky_season_preview", s.id);
        setSeason(s);
        setPreviewing(true);
      })
      .catch(() => {});
  }, [initial.id]);

  useEffect(() => {
    const root = document.getElementById("season-root");
    if (!root) return;
    root.dataset.season = season.id;
    root.dataset.shape = season.shape;
    for (const [k, v] of Object.entries(seasonVars(season))) root.style.setProperty(k, v);
  }, [season]);

  const exit = () => {
    sessionStorage.removeItem("skky_season_preview");
    const url = new URL(window.location.href);
    url.searchParams.delete("season");
    window.location.replace(url.toString());
  };

  return (
    <SeasonContext.Provider value={{ season, previewing }}>
      {children}
      {previewing && (
        <div className="preview-pill" role="status">
          previewing <strong>{season.name}</strong>
          <button onClick={exit}>exit preview</button>
        </div>
      )}
    </SeasonContext.Provider>
  );
}

export function useSeason() {
  const ctx = useContext(SeasonContext);
  if (!ctx) throw new Error("useSeason outside provider");
  return ctx;
}
