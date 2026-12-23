/** Prices are stored in piasters (1 EGP = 100). SKKY displays them as "LE 390". */
export function formatPrice(piasters: number): string {
  const egp = piasters / 100;
  const s = Number.isInteger(egp)
    ? egp.toLocaleString("en-US")
    : egp.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `LE ${s}`;
}

/** SKKY's own "girl math" (from their product pages): occasions per bottle size. */
export const GIRL_MATH: Record<string, [number, number]> = {
  "10ml": [3, 5],
  "30ml": [14, 15],
};
