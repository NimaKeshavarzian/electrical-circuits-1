// Schematic model: part pins, schematic -> netlist conversion, SPICE export, bounds.
//
// A schematic is { parts:[...], wires:[[[x,y],...], ...], nets:{ name:[x,y] } } with integer grid coordinates.
// Two points with the same coordinates are connected; a wire end that lands on the middle of another wire
// is a junction; wires that merely cross are not connected.
//
// Parts:  two-terminal  { type, id, a:[x,y], b:[x,y], value }  type: R C L V VAC I SW E G F H
//         ground        { type:'GND', a }
//         op-amp        { type:'OA', id, at:[x,y] (output pin), flip? }  inputs 4 units to the left
//         transformer   { type:'XF', id, at:[x,y], L1, L2, k } or { ideal:true, ratio }  pins a1,b1,a2,b2
import { sig } from './util.js';

export const U = 20; // pixels per grid unit
export const TWO = new Set(['R', 'C', 'L', 'V', 'VAC', 'I', 'SW', 'E', 'G', 'F', 'H']);

export function pins(p) {
  if (TWO.has(p.type)) return { a: p.a, b: p.b };
  if (p.type === 'GND') return { a: p.a };
  if (p.type === 'OA') {
    const [x, y] = p.at, s = p.flip ? -1 : 1;
    return { out: [x, y], inn: [x - 4, y - s], inp: [x - 4, y + s] };
  }
  if (p.type === 'XF') {
    const [x, y] = p.at;
    return { a1: [x, y], b1: [x, y + 4], a2: [x + 3, y], b2: [x + 3, y + 4] };
  }
  return {};
}

const key = (pt) => pt[0] + ',' + pt[1];
export const onSeg = (a, b, q) => {
  const cr = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  if (cr !== 0) return false;
  return q[0] >= Math.min(a[0], b[0]) && q[0] <= Math.max(a[0], b[0]) && q[1] >= Math.min(a[1], b[1]) && q[1] <= Math.max(a[1], b[1]);
};
const GEOM = new Set(['a', 'b', 'at', 'label', 'flip', 'hide', 'lock', 'value', 'id', 'type', 'ro', 'L1', 'L2', 'ideal', 'ratio', 'up']);

/** Convert a schematic into a solver circuit. Throws Error('noground') if there is no ground symbol. */
export function toNetlist(s) {
  if (!s.parts.some((p) => p.type === 'GND')) throw new Error('noground');
  const parent = new Map();
  const find = (k) => {
    if (!parent.has(k)) parent.set(k, k);
    while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); }
    return k;
  };
  const union = (a, b) => parent.set(find(a), find(b));
  const pts = [], segs = [];
  for (const w of s.wires || []) {
    w.forEach((pt, i) => {
      pts.push(pt); find(key(pt));
      if (i) { union(key(w[i - 1]), key(pt)); segs.push([w[i - 1], pt]); }
    });
  }
  for (const p of s.parts) for (const pt of Object.values(pins(p))) { pts.push(pt); find(key(pt)); }
  for (const pt of Object.values(s.nets || {})) { pts.push(pt); find(key(pt)); }
  for (const [a, b] of segs) for (const q of pts) if (onSeg(a, b, q)) union(key(a), key(q));

  const gnd = new Set(s.parts.filter((p) => p.type === 'GND').map((p) => find(key(p.a))));
  const names = new Map();
  for (const [name, pt] of Object.entries(s.nets || {})) {
    const r = find(key(pt));
    if (!gnd.has(r) && !names.has(r)) names.set(r, name);
  }
  let auto = 0;
  const nodePts = new Map();
  const nm = (pt) => {
    const r = find(key(pt));
    let n = gnd.has(r) ? '0' : names.get(r);
    if (!n) { n = '_a' + ++auto; names.set(r, n); }
    if (!nodePts.has(n)) nodePts.set(n, pt);
    return n;
  };

  const els = [];
  for (const p of s.parts) {
    const pn = pins(p);
    const base = {};
    for (const k in p) if (!GEOM.has(k)) base[k] = p[k];
    const e = { ...base, id: p.id, type: p.type };
    switch (p.type) {
      case 'GND': break;
      case 'R': case 'C': case 'L': els.push({ ...e, n: [nm(pn.a), nm(pn.b)], value: p.value }); break;
      case 'V': case 'I': els.push({ ...e, n: [nm(pn.a), nm(pn.b)], dc: p.dc ?? p.value }); break;
      case 'VAC': {
        const el = { ...e, type: 'V', n: [nm(pn.a), nm(pn.b)], ac: { mag: p.value, ph: p.ph || 0 } };
        if (p.f) el.w = { k: 'sin', off: 0, amp: p.value, f: p.f, ph: p.ph || 0 };
        els.push(el);
        break;
      }
      case 'OA': els.push({ ...e, n: [nm(pn.inp), nm(pn.inn), nm(pn.out)] }); break;
      case 'XF':
        if (p.ideal) els.push({ id: p.id, type: 'T', n: [nm(pn.a1), nm(pn.b1), nm(pn.a2), nm(pn.b2)], ratio: p.ratio });
        else {
          els.push({ id: p.id + 'p', type: 'L', n: [nm(pn.a1), nm(pn.b1)], value: p.L1 });
          els.push({ id: p.id + 's', type: 'L', n: [nm(pn.a2), nm(pn.b2)], value: p.L2 });
          els.push({ id: p.id + 'k', type: 'K', l1: p.id + 'p', l2: p.id + 's', k: p.k });
        }
        break;
      default: els.push({ ...e, n: [nm(pn.a), nm(pn.b)] }); // SW E G F H
    }
  }
  return { ckt: { elements: els }, nodePts, nodeName: nm };
}

/** Bounding box [x0,y0,x1,y1] in grid units, including margins for symbols */
export function bounds(s) {
  const xs = [], ys = [];
  const add = (pt) => { xs.push(pt[0]); ys.push(pt[1]); };
  s.parts.forEach((p) => {
    Object.values(pins(p)).forEach(add);
    if (p.type === 'GND') add([p.a[0], p.a[1] + 1.2]);
    if (p.type === 'OA') { add([p.at[0] - 4, p.at[1] - 2]); add([p.at[0], p.at[1] + 2]); }
  });
  (s.wires || []).forEach((w) => w.forEach(add));
  Object.values(s.nets || {}).forEach(add);
  return [Math.min(...xs) - 2, Math.min(...ys) - 3, Math.max(...xs) + 3, Math.max(...ys) + 2.2];
}

// ---- SPICE export -------------------------------------------------------------------------------------------

const SPICE_PFX = [[1e12, 't'], [1e9, 'g'], [1e6, 'meg'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'u'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
export function spiceNum(v) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  for (const [s, x] of SPICE_PFX) if (a >= s * 0.9995) return String(sig(v / s, 6)) + x;
  return String(v);
}

function spiceSource(e) {
  let s = `DC ${spiceNum(e.w?.k === 'step' || e.w?.k === 'pulse' ? e.w.v0 : e.dc || 0)}`;
  if (e.ac) s += ` AC ${spiceNum(e.ac.mag)} ${e.ac.ph || 0}`;
  const w = e.w;
  if (w?.k === 'step') s += ` PULSE(${spiceNum(w.v0)} ${spiceNum(w.v1)} ${spiceNum(w.t0)} 1n 1n 1e6 2e6)`;
  if (w?.k === 'pulse') s += ` PULSE(${spiceNum(w.v0)} ${spiceNum(w.v1)} ${spiceNum(w.t0)} 1n 1n ${spiceNum(w.tw)} 1e6)`;
  if (w?.k === 'sin') s += ` SIN(${spiceNum(w.off || 0)} ${spiceNum(w.amp)} ${spiceNum(w.f)} ${spiceNum(w.t0 || 0)} 0 ${w.ph || 0})`;
  return s;
}

/** SPICE netlist text (LTspice / PSpice / ngspice) for a solver circuit. sim = {type:'dc'|'ac'|'tran', f?, tstop?} */
export function toSpice(ckt, sim = { type: 'dc' }, title = 'Circuit exported from Circuits Lab') {
  const L = ['* ' + title];
  let uic = false;
  for (const e of ckt.elements) {
    const n = e.n || [];
    switch (e.type) {
      case 'R': L.push(`${e.id} ${n[0]} ${n[1]} ${spiceNum(e.value)}`); break;
      case 'C': case 'L':
        if (e.ic !== undefined) uic = true;
        L.push(`${e.id} ${n[0]} ${n[1]} ${spiceNum(e.value)}${e.ic !== undefined ? ' IC=' + spiceNum(e.ic) : ''}`);
        break;
      case 'V': case 'I': L.push(`${e.id} ${n[0]} ${n[1]} ${spiceSource(e)}`); break;
      case 'E': case 'G': L.push(`${e.id} ${n[0]} ${n[1]} ${e.ctrl[0]} ${e.ctrl[1]} ${spiceNum(e.gain)}`); break;
      case 'H': case 'F': L.push(`${e.id} ${n[0]} ${n[1]} ${e.ctrlI} ${spiceNum(e.gain)}`); break;
      case 'OA': L.push(`E${e.id} ${n[2]} 0 ${n[0]} ${n[1]} ${spiceNum(e.gain || 1e6)}`); break;
      case 'K': L.push(`${e.id} ${e.l1} ${e.l2} ${e.k}`); break;
      case 'SW': L.push(`* ${e.id}: ideal switch between ${n[0]} and ${n[1]} (${e.mode === 'open' ? 'opens' : 'closes'} at t = ${spiceNum(e.t0)}); model it with an S element or a PULSE source`); break;
      case 'T': L.push(`* ${e.id}: ideal transformer (ratio ${e.ratio}); use two coupled inductors with k = 1 in SPICE`); break;
    }
  }
  if (sim.type === 'ac') L.push(`.ac lin 1 ${spiceNum(sim.f)} ${spiceNum(sim.f)}`);
  else if (sim.type === 'tran') L.push(`.tran ${spiceNum(sim.tstop / 500)} ${spiceNum(sim.tstop)}${uic ? ' 0 ' + spiceNum(sim.tstop / 500) + ' uic' : ''}`);
  else L.push('.op');
  L.push('.end');
  return L.join('\n');
}
