// Helpers for writing lessons: part constructors, ladder networks, quick solves, complex numbers.
import { dc, ac, tran, acSweep, cabs, cphase } from '../lib/solver.js';
import { toNetlist } from '../lib/schem.js';

export { fmt, tex, texC, fmtC, num, sig, lin, logspace, RV, clamp, rng } from '../lib/util.js';
export { dc, ac, tran, acSweep, cabs, cphase, toNetlist };

// ---- parts -------------------------------------------------------------------------------------------------
export const P = (type, id, a, b, value, x = {}) => ({ type, id, a, b, value, ...x });
/** A part without position; ladder() places it. `up:true` flips it so its a-terminal is at the bottom. */
export const part = (type, id, value, x = {}) => ({ type, id, value, ...x });
export const GND = (a) => ({ type: 'GND', id: 'G' + a[0] + '_' + a[1], a });
export const OA = (id, at, x = {}) => ({ type: 'OA', id, at, ...x });
export const XF = (id, at, x = {}) => ({ type: 'XF', id, at, ...x });
export const W = (...pts) => pts;
export const S = (parts, wires = [], nets = {}) => ({ parts, wires, nets });

// ---- quick solves of a schematic -----------------------------------------------------------------------------
export const sdc = (s) => dc(toNetlist(s).ckt);
export const sac = (s, f) => ac(toNetlist(s).ckt, f);
export const stran = (s, o) => tran(toNetlist(s).ckt, o);

// ---- ladder networks -----------------------------------------------------------------------------------------
/**
 * Source on the left, then a sequence of series ('s', horizontal on the top rail) and shunt ('p', vertical between
 * the rails) parts. Nets: in (source +), A, B, ... (new nodes after each series part) and `last` (end of the ladder).
 * close:true joins the end of the top rail to the bottom rail (a simple loop).
 */
export function ladder(src, items, { h = 6, step = 5, last = 'out', close = false } = {}) {
  const parts = [], wires = [], nets = { in: [0, 0] };
  const at = (sp, a, b) => (sp.up ? { ...sp, a: b, b: a } : { ...sp, a, b });
  parts.push(at(src, [0, 0], [0, h]), GND([0, h]));
  let x = 0, lastShunt = true, k = 0;
  for (const [kind, sp] of items) {
    if (kind === 's') {
      parts.push(at(sp, [x, 0], [x + step, 0])); x += step; lastShunt = false;
      nets['ABCDEFGH'[k++]] = [x, 0];
    } else {
      if (lastShunt) wires.push(W([x, 0], [x + step, 0])), (x += step);
      parts.push(at(sp, [x, 0], [x, h])); lastShunt = true;
    }
  }
  if (close) wires.push(W([x, 0], [x, h]));
  wires.push(W([0, h], [x, h]));
  if (last) {
    const dup = Object.keys(nets).find((n) => n !== 'in' && nets[n][0] === x && nets[n][1] === 0);
    if (dup) delete nets[dup];
    nets[last] = [x, 0];
  }
  return S(parts, wires, nets);
}
/** source -> series parts -> one shunt part (or a closed loop when shunt is null) */
export const chain = (src, tops, shunt, o = {}) => ladder(src, [...tops.map((s) => ['s', s]), ...(shunt ? [['p', shunt]] : [])], { close: !shunt, ...o });

// ---- complex numbers ({re, im}) ---------------------------------------------------------------------------
export const cx = (re, im = 0) => ({ re, im });
export const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
export const csub = (a, b) => cx(a.re - b.re, a.im - b.im);
export const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
export const cconj = (a) => cx(a.re, -a.im);
export const cpolar = (m, deg) => cx(m * Math.cos((deg * Math.PI) / 180), m * Math.sin((deg * Math.PI) / 180));
export const cscale = (a, k) => cx(a.re * k, a.im * k);
export const rectTxt = (z, unit = '') => {
  const f = (v) => String(Number(Math.abs(v).toPrecision(3)));
  return `${Number(z.re.toPrecision(3))} ${z.im < 0 ? '−' : '+'} j${f(z.im)}${unit ? ' ' + unit : ''}`;
};

// ---- plotting helpers ------------------------------------------------------------------------------------------
export const ser = (n, x, y, c, dash) => ({ n, x, y, c, dash });
export const sample = (x, f) => Array.from(x, f);
export const db = (z) => 20 * Math.log10(z);
/** cumulative trapezoid integral of y over x */
export function cumtrapz(x, y) {
  const o = [0];
  for (let i = 1; i < x.length; i++) o.push(o[i - 1] + ((y[i] + y[i - 1]) / 2) * (x[i] - x[i - 1]));
  return o;
}
export const trapz = (x, y) => cumtrapz(x, y).at(-1);
export const interp = (x, y, xv) => {
  let i = 0;
  while (i < x.length - 2 && x[i + 1] < xv) i++;
  return y[i] + ((y[i + 1] - y[i]) * (xv - x[i])) / (x[i + 1] - x[i]);
};
