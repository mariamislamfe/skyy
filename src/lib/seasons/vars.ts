import type { SeasonTokens } from "./presets";

/** CSS custom properties for a season's tokens (shared by server layout and client preview). */
export function seasonVars(s: { tokens: SeasonTokens }): Record<string, string> {
  return {
    "--s-accent": s.tokens.accent,
    "--s-btn-bg": s.tokens.btnBg,
    "--s-btn-ink": s.tokens.btnInk,
    "--s-bar": s.tokens.bar,
    "--s-bar-ink": s.tokens.barInk,
  };
}
