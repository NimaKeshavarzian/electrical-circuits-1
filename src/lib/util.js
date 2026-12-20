// Number formatting / parsing, a seeded random generator and small array helpers.
// Everything here is locale-neutral for now; localised number formats belong in i18n.js when a locale needs them.

const PREFIXES = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];

export const sig = (x, n = 3) => Number(x.toPrecision(n));

/** Split a number into mantissa and SI prefix: 0.0024 -> {m: 2.4, p: 'm'} */
export function si(v, n = 3) {
  if (v === 0 || !isFinite(v)) return { m: v, p: '' };
  const a = Math.abs(v);
  const pr = PREFIXES.find(([s]) => a >= s * 0.9995) || PREFIXES[PREFIXES.length - 1];
  return { m: sig(v / pr[0], n), p: pr[1] };
}

/** Plain text with SI prefix: fmt(2400,'Ω') -> "2.4 kΩ" */
export function fmt(v, unit = '', n = 3) {
  const { m, p } = si(v, n);
  return `${m}${unit || p ? ' ' : ''}${p}${unit}`;
}

/** Same as fmt but as LaTeX: tex(2400,'Ω') -> "2.4\,\mathrm{k\Omega }" */
export function tex(v, unit = '', n = 3) {
  const { m, p } = si(v, n);
  const parts = (p === 'µ' ? '\\mu ' : p) + (unit === 'Ω' ? '\\Omega ' : unit === '°' ? '^\\circ' : unit);
  return parts ? `${m}\\,\\mathrm{${parts}}` : `${m}`;
}

/** Plain number without unit, up to n significant digits */
export const num = (v, n = 3) => String(sig(v, n));

/** Complex number as magnitude and angle: "5.2 V ∠ -30°" */
export function fmtC(z, unit = '', n = 3) {
  const mag = Math.hypot(z.re, z.im), ph = (Math.atan2(z.im, z.re) * 180) / Math.PI;
  return `${fmt(mag, unit, n)} ∠ ${sig(Math.abs(ph) < 1e-9 ? 0 : ph, 3)}°`;
}
export function texC(z, unit = '', n = 3) {
  const mag = Math.hypot(z.re, z.im), ph = (Math.atan2(z.im, z.re) * 180) / Math.PI;
  return `${tex(mag, unit, n)}\\angle ${sig(Math.abs(ph) < 1e-9 ? 0 : ph, 3)}^\\circ`;
}

/** Parse "4.7k", "2.2 mA", "1e-3", "10µF" ... into a number in base units. Returns NaN if invalid. */
export function parseNum(str, unit = '') {
  const m = String(str).trim().replace(/,/g, '.').replace(/u/g, 'µ').match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*(.*)$/i);
  if (!m) return NaN;
  let v = parseFloat(m[1]);
  const rest = m[2].trim();
  if (!rest) return v;
  const unitRe = unit ? new RegExp('^' + (unit === 'Ω' ? '(Ω|ohms?)' : unit) + '$', 'i') : null;
  if (unitRe && unitRe.test(rest)) return v;
  const pf = PREFIXES.find(([, s]) => s && rest.startsWith(s));
  const tail = pf ? rest.slice(pf[1].length) : rest;
  if (pf && (tail === '' || !unitRe || unitRe.test(tail))) return v * pf[0];
  if (/^meg/i.test(rest)) return v * 1e6;
  return unitRe ? NaN : v;
}

/** Seeded random generator (mulberry32) */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
  };
}

export const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
export const logspace = (a, b, n) => lin(Math.log10(a), Math.log10(b), n).map((x) => 10 ** x);
/** Handy resistor-like values for random problems */
export const RV = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000];
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** [factor, prefix] for the SI prefix that suits the magnitude of v: prefixOf(0.0024) -> [0.001, 'm'] */
export const prefixOf = (v) => {
  if (!v || !isFinite(v)) return [1, ''];
  const a = Math.abs(v);
  return PREFIXES.find(([s]) => a >= s * 0.9995) || PREFIXES[PREFIXES.length - 1];
};
