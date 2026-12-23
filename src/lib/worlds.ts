/** Visual identity of each fragrance world. Colors are sampled from SKKY's product photography. */
export type WorldId = "sea" | "creme" | "stars" | "noel";

export type World = {
  id: WorldId;
  name: string;
  word: string; // the giant word behind the bottle
  verb: string; // the interaction language
  hint: string;
  bg: string; // light page tint (hero / PDP)
  deep: string; // immersive chapter background
  ink: string; // text on bg
  accent: string; // cap color
  liquid: string;
  glass: string;
  onDeep: string; // text on deep
};

export const WORLDS: Record<WorldId, World> = {
  creme: {
    id: "creme",
    name: "midnight crème",
    word: "crème",
    verb: "swirl",
    hint: "move slowly to swirl the crème",
    bg: "#F7E3E8",
    deep: "#2A1219",
    ink: "#5B1F33",
    accent: "#F2B7C9",
    liquid: "#EC9DB5",
    glass: "#FBE9EF",
    onDeep: "#F9DCE4",
  },
  stars: {
    id: "stars",
    name: "by the stars",
    word: "stars",
    verb: "connect",
    hint: "drag across the sky to connect the notes",
    bg: "#F3E6D2",
    deep: "#0E1430",
    ink: "#6B4524",
    accent: "#E7D1B4",
    liquid: "#E8BC74",
    glass: "#FAF1E3",
    onDeep: "#F3E6D2",
  },
  sea: {
    id: "sea",
    name: "by the sea",
    word: "sea",
    verb: "touch",
    hint: "touch the water",
    bg: "#DCF2F4",
    deep: "#05414D",
    ink: "#0D5D6B",
    accent: "#5CC6D6",
    liquid: "#45BFD0",
    glass: "#E9F8FA",
    onDeep: "#D8F4F7",
  },
  noel: {
    id: "noel",
    name: "noël",
    word: "noël",
    verb: "shake",
    hint: "drag or tap to shake the snow globe",
    bg: "#F7F0EC",
    deep: "#8E0F22",
    ink: "#A3132A",
    accent: "#C8152F",
    liquid: "#FBFAF8",
    glass: "#FFFFFF",
    onDeep: "#FFF4F1",
  },
};

export const WORLD_ORDER: WorldId[] = ["creme", "stars", "sea", "noel"];

export function worldOf(id: string | null | undefined): World | null {
  return id && id in WORLDS ? WORLDS[id as WorldId] : null;
}
