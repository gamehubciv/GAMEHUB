export const horizons = [1, 2, 3, 5],
  targets = [1.5, 2, 3, 5];
export type Round = { id: string; time: number; x: number };
// Prequential evaluation: score each forecast only after its entire horizon.
export function evaluate(rows: Round[], h: number, t: number) {
  let hits = 0,
    n = 0,
    error = 0,
    p = 0.5,
    baseError = 0;
  const pending: { p: number; b: number }[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (i >= h) {
      const y = Number(rows.slice(i - h + 1, i + 1).some((r) => r.x >= t));
      const prev = pending.shift()!;
      if (i >= h * 2 + 29) {
        error += (prev.p - y) ** 2;
        baseError += (prev.b - y) ** 2;
        n++;
      }
      hits += y;
      p += 0.04 * (y - p);
    }
    pending.push({ p, b: (hits + 1) / (Math.max(0, i - h + 1) + 2) });
  }
  return {
    p,
    n,
    error: n ? error / n : null,
    base: n ? baseError / n : null,
    ready: rows.length >= 30 + h,
  };
}
