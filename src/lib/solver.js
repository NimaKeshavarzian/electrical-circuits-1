// Circuit solver: modified nodal analysis (MNA) for DC, AC (phasor) and transient analysis.
// Pure functions, no DOM. Always solves in complex arithmetic; DC and transient simply keep the real part.
//
// Circuit  = { elements: [ ... ] }, node '0' (or 'gnd') is ground. Every element has a unique `id`.
//   R, C, L : { n:[a,b], value, ic? }                     (ic = initial voltage of C / current of L)
//   V, I    : { n:[+,-], dc, w?, ac?:{mag,ph} }           I flows a -> b through the source
//   E, G    : { n:[p,q], ctrl:[c,d], gain }               VCVS, VCCS
//   H, F    : { n:[p,q], ctrlI:'id', gain }               CCVS, CCCS (control = branch current of element `id`)
//   OA      : { n:[inp,inn,out], gain? }                  ideal op-amp (nullor) unless `gain` (open-loop) is given
//   SW      : { n:[a,b], t0, mode:'close'|'open' }        ideal switch changing state at t0
//   K       : { l1:'Lid', l2:'Lid', k }                   mutual coupling between two inductors
//   T       : { n:[p1,q1,p2,q2], ratio }                  ideal transformer, v2 = ratio * v1
// Waveforms (transient): w = {k:'dc',v} | {k:'step',v0,v1,t0} | {k:'pulse',v0,v1,t0,tw} | {k:'sin',off,amp,f,ph,t0}
// Sign convention for every element: v = V(n[0]) - V(n[1]); i flows n[0] -> n[1] through the element;
// absorbed power = v * i (negative for a source that delivers power).

const GMIN = 1e-12; // keeps floating nodes solvable
const GBIG = 1e9; // forces initial capacitor voltages
const T_INIT = -1e-12; // "t = 0-": state just before the switching instant
const BRANCH = new Set(['V', 'L', 'E', 'H', 'OA', 'T']);
const KNOWN = new Set(['R', 'C', 'L', 'V', 'I', 'E', 'G', 'H', 'F', 'OA', 'SW', 'K', 'T']);

class Sys {
  constructor(n) {
    this.n = n;
    this.Ar = new Float64Array(n * n);
    this.Ai = new Float64Array(n * n);
    this.br = new Float64Array(n);
    this.bi = new Float64Array(n);
  }
  reset() {
    this.Ar.fill(0); this.Ai.fill(0); this.br.fill(0); this.bi.fill(0);
  }
  add(i, j, re, im = 0) {
    if (i < 0 || j < 0) return;
    this.Ar[i * this.n + j] += re;
    this.Ai[i * this.n + j] += im;
  }
  rhs(i, re, im = 0) {
    if (i < 0) return;
    this.br[i] += re;
    this.bi[i] += im;
  }
  // Gaussian elimination with partial pivoting (destroys the matrix)
  solve() {
    const { n, Ar, Ai, br, bi } = this;
    for (let c = 0; c < n; c++) {
      let piv = c, best = Math.hypot(Ar[c * n + c], Ai[c * n + c]);
      for (let r = c + 1; r < n; r++) {
        const m = Math.hypot(Ar[r * n + c], Ai[r * n + c]);
        if (m > best) { best = m; piv = r; }
      }
      if (best < 1e-30) throw new Error('singular');
      if (piv !== c) {
        for (let k = 0; k < n; k++) {
          let t = Ar[c * n + k]; Ar[c * n + k] = Ar[piv * n + k]; Ar[piv * n + k] = t;
          t = Ai[c * n + k]; Ai[c * n + k] = Ai[piv * n + k]; Ai[piv * n + k] = t;
        }
        let t = br[c]; br[c] = br[piv]; br[piv] = t;
        t = bi[c]; bi[c] = bi[piv]; bi[piv] = t;
      }
      const pr = Ar[c * n + c], pi = Ai[c * n + c], d = pr * pr + pi * pi;
      for (let r = c + 1; r < n; r++) {
        const ar = Ar[r * n + c], ai = Ai[r * n + c];
        if (ar === 0 && ai === 0) continue;
        const fr = (ar * pr + ai * pi) / d, fi = (ai * pr - ar * pi) / d;
        for (let k = c; k < n; k++) {
          const xr = Ar[c * n + k], xi = Ai[c * n + k];
          Ar[r * n + k] -= fr * xr - fi * xi;
          Ai[r * n + k] -= fr * xi + fi * xr;
        }
        br[r] -= fr * br[c] - fi * bi[c];
        bi[r] -= fr * bi[c] + fi * br[c];
      }
    }
    const xr = new Float64Array(n), xi = new Float64Array(n);
    for (let r = n - 1; r >= 0; r--) {
      let sr = br[r], si = bi[r];
      for (let k = r + 1; k < n; k++) {
        sr -= Ar[r * n + k] * xr[k] - Ai[r * n + k] * xi[k];
        si -= Ar[r * n + k] * xi[k] + Ai[r * n + k] * xr[k];
      }
      const pr = Ar[r * n + r], pi = Ai[r * n + r], d = pr * pr + pi * pi;
      xr[r] = (sr * pr + si * pi) / d;
      xi[r] = (si * pr - sr * pi) / d;
      if (!(Math.abs(xr[r]) < 1e12 && Math.abs(xi[r]) < 1e12)) throw new Error('singular');
    }
    return [xr, xi];
  }
}

export function compile(ckt) {
  const names = [], idx = new Map();
  const nd = (s) => {
    s = String(s);
    if (s === '0' || s === 'gnd') return -1;
    let i = idx.get(s);
    if (i === undefined) { i = names.length; idx.set(s, i); names.push(s); }
    return i;
  };
  const els = ckt.elements.map((e) => {
    if (!KNOWN.has(e.type)) throw new Error('unknown element type ' + e.type);
    const x = { ...e };
    x.nx = (e.n || []).map(nd);
    if (e.ctrl) x.cx = e.ctrl.map(nd);
    return x;
  });
  const N0 = names.length;
  let nb = 0;
  const byId = new Map();
  els.forEach((e, i) => {
    if (byId.has(e.id)) throw new Error('duplicate id ' + e.id);
    byId.set(e.id, i);
    if (BRANCH.has(e.type)) { e.br = N0 + nb; nb += e.type === 'T' ? 2 : 1; }
  });
  els.forEach((e) => {
    if (e.type === 'K') {
      const ia = byId.get(e.l1), ib = byId.get(e.l2);
      const M = e.k * Math.sqrt(els[ia].value * els[ib].value);
      (els[ia].mut ??= []).push({ j: ib, M });
      (els[ib].mut ??= []).push({ j: ia, M });
    }
    if (e.type === 'F' || e.type === 'H') {
      const j = byId.get(e.ctrlI);
      if (j === undefined || els[j].br === undefined) throw new Error('bad control current ' + e.ctrlI);
      e.cbr = els[j].br;
    }
  });
  return { els, names, N0, N: N0 + nb, byId };
}

function wave(e, t) {
  const w = e.w;
  if (!w) return e.dc || 0;
  switch (w.k) {
    case 'dc': return w.v;
    case 'step': return t >= w.t0 ? w.v1 : w.v0;
    case 'pulse': return t >= w.t0 && t < w.t0 + w.tw ? w.v1 : w.v0;
    case 'sin': {
      const t0 = w.t0 || 0, ph = ((w.ph || 0) * Math.PI) / 180;
      return (w.off || 0) + w.amp * Math.sin(2 * Math.PI * w.f * Math.max(t - t0, 0) + ph);
    }
  }
  return 0;
}

function srcVal(e, m) {
  if (m.mode === 'ac') {
    if (!e.ac) return [0, 0];
    const ph = ((e.ac.ph || 0) * Math.PI) / 180;
    return [e.ac.mag * Math.cos(ph), e.ac.mag * Math.sin(ph)];
  }
  return [wave(e, m.mode === 'tran' ? m.t : T_INIT), 0];
}

const swClosed = (e, t) => (e.mode === 'open' ? t < e.t0 : t >= e.t0);

function cond(S, p, q, g, b) {
  S.add(p, p, g, b); S.add(q, q, g, b); S.add(p, q, -g, -b); S.add(q, p, -g, -b);
}

// m = { mode:'dc'|'ac'|'tran', init, w (rad/s), t, a, beta, st }
// Transient companion models: i_C = a*C*(v - v_prev) - beta*i_prev, v_L = a*L*(i - i_prev) - beta*v_prev
// (trapezoidal: a = 2/h, beta = 1; backward Euler: a = 1/h, beta = 0)
function stamp(c, S, m) {
  const { els, N0 } = c;
  for (let i = 0; i < N0; i++) S.add(i, i, GMIN);
  els.forEach((e, ei) => {
    const [p, q] = e.nx, k = e.br;
    switch (e.type) {
      case 'R': cond(S, p, q, 1 / e.value, 0); break;
      case 'SW': cond(S, p, q, swClosed(e, m.t) ? 1e3 : 1e-9, 0); break;
      case 'C':
        if (m.mode === 'ac') cond(S, p, q, 0, m.w * e.value);
        else if (m.mode === 'tran') {
          const G = m.a * e.value, I = G * m.st.v[ei] + m.beta * m.st.i[ei];
          cond(S, p, q, G, 0); S.rhs(p, I); S.rhs(q, -I);
        } else if (m.init && e.ic !== undefined) {
          cond(S, p, q, GBIG, 0); S.rhs(p, GBIG * e.ic); S.rhs(q, -GBIG * e.ic);
        }
        break;
      case 'L':
        S.add(p, k, 1); S.add(q, k, -1);
        if (m.init && e.ic !== undefined) { S.add(k, k, 1); S.rhs(k, e.ic); break; }
        S.add(k, p, 1); S.add(k, q, -1);
        if (m.mode === 'ac') {
          S.add(k, k, 0, -m.w * e.value);
          (e.mut || []).forEach((u) => S.add(k, els[u.j].br, 0, -m.w * u.M));
        } else if (m.mode === 'tran') {
          S.add(k, k, -m.a * e.value);
          let rh = -m.a * e.value * m.st.i[ei] - m.beta * m.st.v[ei];
          (e.mut || []).forEach((u) => { S.add(k, els[u.j].br, -m.a * u.M); rh -= m.a * u.M * m.st.i[u.j]; });
          S.rhs(k, rh);
        }
        break;
      case 'V': {
        S.add(p, k, 1); S.add(q, k, -1); S.add(k, p, 1); S.add(k, q, -1);
        const [re, im] = srcVal(e, m); S.rhs(k, re, im);
        break;
      }
      case 'I': {
        const [re, im] = srcVal(e, m); S.rhs(p, -re, -im); S.rhs(q, re, im);
        break;
      }
      case 'E':
        S.add(p, k, 1); S.add(q, k, -1); S.add(k, p, 1); S.add(k, q, -1);
        S.add(k, e.cx[0], -e.gain); S.add(k, e.cx[1], e.gain);
        break;
      case 'G':
        S.add(p, e.cx[0], e.gain); S.add(p, e.cx[1], -e.gain);
        S.add(q, e.cx[0], -e.gain); S.add(q, e.cx[1], e.gain);
        break;
      case 'F': S.add(p, e.cbr, e.gain); S.add(q, e.cbr, -e.gain); break;
      case 'H':
        S.add(p, k, 1); S.add(q, k, -1); S.add(k, p, 1); S.add(k, q, -1); S.add(k, e.cbr, -e.gain);
        break;
      case 'OA': {
        const out = e.nx[2];
        S.add(out, k, 1);
        if (e.gain) { S.add(k, out, 1); S.add(k, p, -e.gain); S.add(k, q, e.gain); }
        else { S.add(k, p, 1); S.add(k, q, -1); }
        break;
      }
      case 'T': {
        const [p1, q1, p2, q2] = e.nx, n = e.ratio;
        S.add(p1, k, 1); S.add(q1, k, -1); S.add(p2, k + 1, 1); S.add(q2, k + 1, -1);
        S.add(k, p1, n); S.add(k, q1, -n); S.add(k, p2, -1); S.add(k, q2, 1);
        S.add(k + 1, k, 1); S.add(k + 1, k + 1, n);
        break;
      }
    }
  });
}

// Turn a solution vector into per-node voltages and per-element v / i, as [re, im] pairs.
function post(c, x, m) {
  const [xr, xi] = x;
  const V = (n) => (n < 0 ? [0, 0] : [xr[n], xi[n]]);
  const v = { 0: [0, 0] }, i = {}, vd = {};
  c.names.forEach((nm, n) => (v[nm] = [xr[n], xi[n]]));
  c.els.forEach((e, ei) => {
    if (e.type === 'K') return;
    const a = V(e.nx[0]), b = V(e.nx[1]);
    let d = [a[0] - b[0], a[1] - b[1]], cur = [0, 0];
    const br = (k) => [xr[k], xi[k]];
    switch (e.type) {
      case 'R': cur = [d[0] / e.value, d[1] / e.value]; break;
      case 'SW': { const g = swClosed(e, m.t) ? 1e3 : 1e-9; cur = [d[0] * g, d[1] * g]; break; }
      case 'C':
        if (m.mode === 'ac') cur = [-m.w * e.value * d[1], m.w * e.value * d[0]];
        else if (m.mode === 'tran') cur = [m.a * e.value * (d[0] - m.st.v[ei]) - m.beta * m.st.i[ei], 0];
        break;
      case 'L': case 'V': case 'E': case 'H': case 'T': cur = br(e.br); break;
      case 'OA': d = V(e.nx[2]); cur = [-xr[e.br], -xi[e.br]]; break;
      case 'I': cur = srcVal(e, m); break;
      case 'G': {
        const c1 = V(e.cx[0]), c2 = V(e.cx[1]);
        cur = [e.gain * (c1[0] - c2[0]), e.gain * (c1[1] - c2[1])];
        break;
      }
      case 'F': cur = [e.gain * xr[e.cbr], e.gain * xi[e.cbr]]; break;
    }
    i[e.id] = cur; vd[e.id] = d;
  });
  return { v, i, vd };
}

function solveAt(c, m, S) {
  S = S || new Sys(c.N);
  S.reset();
  stamp(c, S, m);
  return S.solve();
}

const toReal = (o) => {
  const r = { v: {}, i: {}, vd: {}, p: {} };
  for (const k in o.v) r.v[k] = o.v[k][0];
  for (const k in o.i) { r.i[k] = o.i[k][0]; r.vd[k] = o.vd[k][0]; r.p[k] = r.i[k] * r.vd[k]; }
  return r;
};
const toCx = (o) => {
  const f = (z) => ({ re: z[0], im: z[1] });
  const r = { v: {}, i: {}, vd: {} };
  for (const g of ['v', 'i', 'vd']) for (const k in o[g]) r[g][k] = f(o[g][k]);
  return r;
};

/** DC operating point: capacitors open, inductors short. Returns {v, i, vd, p}. */
export function dc(ckt) {
  const c = compile(ckt), m = { mode: 'dc', t: T_INIT };
  return toReal(post(c, solveAt(c, m), m));
}

/** Sinusoidal steady state at frequency f (Hz). Quantities are complex {re, im} peak phasors. */
export function ac(ckt, f) {
  return acOn(compile(ckt), f);
}
function acOn(c, f) {
  const m = { mode: 'ac', w: 2 * Math.PI * f, t: 0 };
  const r = toCx(post(c, solveAt(c, m), m));
  r.f = f;
  return r;
}
/** AC solution at each frequency of `freqs`; returns [{v, i, vd, f}, ...]. */
export function acSweep(ckt, freqs) {
  const c = compile(ckt);
  return freqs.map((f) => acOn(c, f));
}

/**
 * Transient analysis from t = 0 to tstop with `steps` fixed steps (trapezoidal rule, backward Euler on the step
 * that contains a discontinuity). The state at t = 0 is the DC solution just before t = 0, with any `ic` applied.
 * Returns { t, v:{node: Float64Array}, i:{id: Float64Array}, vd:{id: Float64Array} }.
 */
export function tran(ckt, { tstop, steps = 1500 }) {
  const c = compile(ckt), h = tstop / steps, E = c.els.length;
  const st = { v: new Float64Array(E), i: new Float64Array(E) };
  const S = new Sys(c.N);
  const m0 = { mode: 'dc', t: T_INIT, init: true };
  let x = solveAt(c, m0, S);
  const out = { t: new Float64Array(steps + 1), v: {}, i: {}, vd: {} };
  const record = (s, r) => {
    for (const k in r.v) if (k !== '0') (out.v[k] ??= new Float64Array(steps + 1))[s] = r.v[k][0];
    for (const k in r.i) {
      (out.i[k] ??= new Float64Array(steps + 1))[s] = r.i[k][0];
      (out.vd[k] ??= new Float64Array(steps + 1))[s] = r.vd[k][0];
    }
  };
  const load = (xs, r) => {
    c.els.forEach((e, ei) => {
      if (e.type === 'C') { st.v[ei] = r.vd[e.id][0]; st.i[ei] = r.i[e.id][0]; }
      if (e.type === 'L') { st.i[ei] = r.i[e.id][0]; st.v[ei] = r.vd[e.id][0]; }
    });
  };
  let r = post(c, x, m0);
  record(0, r);
  load(x, r);
  const bps = [];
  c.els.forEach((e) => {
    if (e.w?.k === 'step') bps.push(e.w.t0);
    if (e.w?.k === 'pulse') bps.push(e.w.t0, e.w.t0 + e.w.tw);
    if (e.type === 'SW') bps.push(e.t0);
  });
  for (let s = 1; s <= steps; s++) {
    const t = s * h;
    const bp = s === 1 || bps.some((b) => b > t - h + 1e-9 * h && b <= t + 1e-9 * h);
    const m = { mode: 'tran', t, a: bp ? 1 / h : 2 / h, beta: bp ? 0 : 1, st };
    x = solveAt(c, m, S);
    r = post(c, x, m);
    record(s, r);
    out.t[s] = t;
    load(x, r);
  }
  return out;
}

export const cabs = (z) => Math.hypot(z.re, z.im);
export const cphase = (z) => (Math.atan2(z.im, z.re) * 180) / Math.PI;
