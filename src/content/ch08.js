// Chapter 8: Second-order circuits and convolution. Text lives in locales/<code>/ch08.js.
import { P, part, S, W, GND, chain, sac, tex, num, logspace, lin, ser, db, cabs, cphase, trapz } from './kit.js';
import { sallenKey } from './circuits.js';

const pick = (r, a) => r.pick(a);
const ev = (t, f) => Array.from(t, f);
const step = (v1) => ({ k: 'step', t0: 0, v0: 0, v1 });
const RS = [10, 22, 47, 100, 220];
const LS = [4.7e-3, 10e-3, 22e-3, 47e-3];
const CS = [1e-6, 2.2e-6, 4.7e-6, 10e-6];

/** Natural response of v'' + 2αv' + ω0²v = 0 with v(0)=V0, v'(0)=D */
export function second(V0, D, a, w0, t) {
  const d = a * a - w0 * w0;
  if (Math.abs(d) < 1e-9 * w0 * w0) return Math.exp(-a * t) * (V0 + (D + a * V0) * t);
  if (d < 0) { const wd = Math.sqrt(-d); return Math.exp(-a * t) * (V0 * Math.cos(wd * t) + ((D + a * V0) / wd) * Math.sin(wd * t)); }
  const q = Math.sqrt(d), s1 = -a + q, s2 = -a - q, A = (D - s2 * V0) / (s1 - s2);
  return A * Math.exp(s1 * t) + (V0 - A) * Math.exp(s2 * t);
}
const info = (a, w0) => ({ zeta: a / w0, kind: Math.abs(a - w0) < 1e-6 * w0 ? 'crit' : a < w0 ? 'under' : 'over', wd: a < w0 ? Math.sqrt(w0 * w0 - a * a) : 0 });
const span = (a, w0) => { const d = a * a - w0 * w0; return d < 0 ? Math.min(6 / a, (30 * 2 * Math.PI) / w0) : 5 / (a - Math.sqrt(d)); };
const readouts = (a, w0) => {
  const i = info(a, w0);
  return [{ l: '\\alpha', v: a, u: 'rad/s' }, { l: '\\omega_0', v: w0, u: 'rad/s' }, { l: '\\zeta=\\alpha/\\omega_0', txt: num(i.zeta) }, { l: '\\text{case}', txt: 'ch08.case.' + i.kind }, ...(i.wd ? [{ l: '\\omega_d', v: i.wd, u: 'rad/s' }] : [])];
};
const rlcP = (min, max, v, k, l, u, log = true) => ({ k, l, min, max, log, v, u });

// ---- series RLC natural response ----
const serNat = (p) => S([P('C', 'C1', [0, 0], [0, 6], p.C, { ic: p.V0 }), P('R', 'R1', [0, 0], [6, 0], p.R), P('L', 'L1', [6, 0], [6, 6], p.L, { ic: 0 }), GND([0, 6])], [W([0, 6], [6, 6])], { out: [0, 0] });
const serNatLab = {
  t: 'lab', cap: 'ch08.s1.lab1',
  params: [{ k: 'V0', l: 'V_0', min: 1, max: 10, step: 1, v: 10, u: 'V' }, rlcP(5, 500, 20, 'R', 'R', 'Ω'), rlcP(1e-3, 100e-3, 10e-3, 'L', 'L', 'H'), rlcP(1e-6, 100e-6, 10e-6, 'C', 'C', 'F')],
  sim: { type: 'tran', steps: 8000, tstop: (p) => span(p.R / (2 * p.L), 1 / Math.sqrt(p.L * p.C)) },
  build: serNat,
  show: { n: ['out'], i: ['L1'] },
  out: (r, p) => {
    const a = p.R / (2 * p.L), w0 = 1 / Math.sqrt(p.L * p.C);
    return { readouts: [...readouts(a, w0), { l: 'R_{crit}=2\\sqrt{L/C}', v: 2 * Math.sqrt(p.L / p.C), u: 'Ω' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('v_C simulated', r.t, r.v.out, 1), ser('formula', r.t, ev(r.t, (t) => second(p.V0, 0, a, w0, t)), 2, true)] }] };
  },
};

// ---- series RLC step response ----
const serStepLab = {
  t: 'lab', cap: 'ch08.s2.lab1',
  params: [{ k: 'Vs', l: 'V_s', min: 1, max: 10, step: 1, v: 10, u: 'V' }, rlcP(5, 500, 20, 'R', 'R', 'Ω'), rlcP(1e-3, 100e-3, 10e-3, 'L', 'L', 'H'), rlcP(1e-6, 100e-6, 10e-6, 'C', 'C', 'F')],
  sim: { type: 'tran', steps: 8000, tstop: (p) => span(p.R / (2 * p.L), 1 / Math.sqrt(p.L * p.C)) },
  build: (p) => chain(part('V', 'V1', 0, { w: step(p.Vs) }), [part('R', 'R1', p.R), part('L', 'L1', p.L)], part('C', 'C1', p.C)),
  show: { n: ['out'], i: ['L1'] },
  out: (r, p) => {
    const a = p.R / (2 * p.L), w0 = 1 / Math.sqrt(p.L * p.C), i = info(a, w0);
    const os = i.kind === 'under' ? 100 * Math.exp((-Math.PI * i.zeta) / Math.sqrt(1 - i.zeta * i.zeta)) : 0;
    return { readouts: [...readouts(a, w0), { l: '\\text{overshoot}', txt: num(os) + ' %' }, { l: 'v_{max}', v: Math.max(...r.v.out), u: 'V' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('v_C simulated', r.t, r.v.out, 1), ser('formula', r.t, ev(r.t, (t) => p.Vs + second(-p.Vs, 0, a, w0, t)), 2, true)] }] };
  },
};

// ---- parallel RLC natural response ----
const parNat = (p) => S([P('C', 'C1', [0, 0], [0, 6], p.C, { ic: p.V0 }), P('L', 'L1', [6, 0], [6, 6], p.L, { ic: 0 }), P('R', 'R1', [12, 0], [12, 6], p.R), GND([0, 6])], [W([0, 0], [12, 0]), W([0, 6], [12, 6])], { out: [0, 0] });
const parLab = {
  t: 'lab', cap: 'ch08.s3.lab1',
  params: [{ k: 'V0', l: 'V_0', min: 1, max: 10, step: 1, v: 10, u: 'V' }, rlcP(20, 5000, 500, 'R', 'R', 'Ω'), rlcP(1e-3, 100e-3, 10e-3, 'L', 'L', 'H'), rlcP(1e-6, 100e-6, 10e-6, 'C', 'C', 'F')],
  sim: { type: 'tran', steps: 8000, tstop: (p) => span(1 / (2 * p.R * p.C), 1 / Math.sqrt(p.L * p.C)) },
  build: parNat,
  show: { n: ['out'], i: ['L1'] },
  out: (r, p) => {
    const a = 1 / (2 * p.R * p.C), w0 = 1 / Math.sqrt(p.L * p.C);
    return { readouts: readouts(a, w0), plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('v simulated', r.t, r.v.out, 1), ser('formula', r.t, ev(r.t, (t) => second(p.V0, -2 * a * p.V0, a, w0, t)), 2, true)] }] };
  },
};

// ---- Sallen-Key low-pass ----
const skCkt = (p) => sallenKey({ R1: p.R, R2: p.R, C1: p.C1, C2: p.C2, src: part('VAC', 'Vin', 1) });
const skLab = {
  t: 'lab', cap: 'ch08.s3.lab2',
  params: [rlcP(1000, 100000, 10000, 'R', 'R_1=R_2', 'Ω'), rlcP(1e-9, 1e-6, 10e-9, 'C1', 'C_1', 'F'), rlcP(1e-9, 1e-6, 10e-9, 'C2', 'C_2', 'F')],
  sim: { type: 'ac', f: (p) => 1 / (2 * Math.PI * p.R * Math.sqrt(p.C1 * p.C2)) },
  build: skCkt,
  show: { n: ['out'] },
  out: (r, p) => {
    const f0 = 1 / (2 * Math.PI * p.R * Math.sqrt(p.C1 * p.C2)), Q = Math.sqrt(p.C1 / p.C2) / 2;
    const f = logspace(f0 / 30, f0 * 30, 120), g = f.map((x) => sac(skCkt(p), x).v.out);
    return { readouts: [{ l: 'f_0', v: f0, u: 'Hz' }, { l: 'Q=\\tfrac12\\sqrt{C_1/C_2}', txt: num(Q) }, { l: '|H(f_0)|', txt: num(cabs(r.v.out)) }],
      plots: [{ xl: 'f', xu: 'Hz', yl: '|H|', yu: 'dB', logx: true, h: 220, series: [ser('gain', f, g.map((z) => db(cabs(z))), 1)], marks: [{ x: f0, label: 'f₀' }] },
        { xl: 'f', xu: 'Hz', yl: 'phase', yu: '°', logx: true, h: 160, series: [ser('phase', f, g.map((z) => cphase(z)), 2)] }] };
  },
};

// ---- convolution ----
const shape = (kind, tw) => (t) => (t < 0 || t > tw ? 0 : kind === 'pulse' ? 1 : kind === 'ramp' ? t / tw : Math.sin((Math.PI * t) / tw));
const convLab = {
  t: 'lab', cap: 'ch08.s4.lab1',
  params: [{ k: 'kind', type: 'select', l: '', v: 'pulse', opts: [['pulse', 'ch08.s4.opt.pulse'], ['ramp', 'ch08.s4.opt.ramp'], ['sine', 'ch08.s4.opt.sine']] },
    { k: 'tau', l: '\\tau', min: 0.1e-3, max: 10e-3, log: true, v: 1e-3, u: 's' }, { k: 'tw', l: 't_w', min: 0.1e-3, max: 10e-3, log: true, v: 2e-3, u: 's' },
    { k: 'tc', l: 't', min: 0, max: 1, step: 0.01, v: 0.4, u: '' }],
  out: (_, p) => {
    const T = p.tw + 5 * p.tau, N = 500, t = lin(0, T, N + 1), dt = T / N, x = shape(p.kind, p.tw), h = (s) => (s < 0 ? 0 : Math.exp(-s / p.tau) / p.tau);
    const y = t.map((tk) => { let s = 0; for (let j = 0; j <= N; j++) { const w = j === 0 || j === N ? 0.5 : 1; if (t[j] > tk) break; s += w * x(t[j]) * h(tk - t[j]); } return s * dt; });
    const tc = p.tc * T, prod = t.map((s) => (s <= tc ? x(s) * h(tc - s) * p.tau : 0));
    return {
      readouts: [{ l: 't', v: tc, u: 's' }, { l: 'y(t)=\\int_0^t x(s)\\,h(t-s)\\,ds', v: trapz(t, t.map((s) => (s <= tc ? x(s) * h(tc - s) : 0))), u: '' }],
      plots: [{ xl: 's', xu: 's', yl: '', yu: '', h: 200, series: [ser('x(s)', t, t.map(x), 3), ser('h(t−s)·τ', t, t.map((s) => (s <= tc ? h(tc - s) * p.tau : 0)), 2, true), ser('product·τ', t, prod, 1)], marks: [{ x: tc, label: 't' }] },
        { xl: 't', xu: 's', yl: 'y', yu: '', h: 200, series: [ser('y=x∗h', t, y, 1), ser('x', t, t.map(x), 3, true)], marks: [{ x: tc, label: 't' }] }],
    };
  },
};

export default {
  id: 'ch08',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch08.s1.intro' }, serNatLab, { t: 'note', kind: 'key', k: 'ch08.s1.note1' },
      { t: 'q', id: 'ch08.q1', kind: 'num', k: 'ch08.s1.q1', gen: (r) => { const R = pick(r, RS), L = pick(r, LS); return { vars: { R: tex(R, 'Ω'), L: tex(L, 'H') }, ans: R / (2 * L), unit: 'rad/s' }; } },
      { t: 'q', id: 'ch08.q2', kind: 'num', k: 'ch08.s1.q2', gen: (r) => { const L = pick(r, LS), C = pick(r, CS); return { vars: { L: tex(L, 'H'), C: tex(C, 'F') }, ans: 1 / Math.sqrt(L * C), unit: 'rad/s' }; } },
      { t: 'q', id: 'ch08.q3', kind: 'num', k: 'ch08.s1.q3', gen: (r) => { const L = pick(r, LS), C = pick(r, CS); return { vars: { L: tex(L, 'H'), C: tex(C, 'F') }, ans: 2 * Math.sqrt(L / C), unit: 'Ω' }; } },
      { t: 'q', id: 'ch08.q4', kind: 'mc', k: 'ch08.s1.q4', ok: 0 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch08.s2.intro' }, serStepLab,
      { t: 'q', id: 'ch08.q5', kind: 'num', k: 'ch08.s2.q1', gen: (r) => { const R = pick(r, RS), L = pick(r, LS), C = pick(r, CS); return { vars: { R: tex(R, 'Ω'), L: tex(L, 'H'), C: tex(C, 'F') }, ans: (R / 2) * Math.sqrt(C / L), unit: '' }; } },
      { t: 'q', id: 'ch08.q6', kind: 'num', k: 'ch08.s2.q2', gen: (r) => { const R = pick(r, [10, 22, 47]), L = pick(r, [22e-3, 47e-3]), C = pick(r, [4.7e-6, 10e-6]); const z = (R / 2) * Math.sqrt(C / L); return { vars: { R: tex(R, 'Ω'), L: tex(L, 'H'), C: tex(C, 'F') }, ans: 100 * Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), unit: '%' }; } },
      { t: 'q', id: 'ch08.q7', kind: 'mc', k: 'ch08.s2.q3', ok: 2 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch08.s3.intro' }, parLab, skLab,
      { t: 'q', id: 'ch08.q8', kind: 'num', k: 'ch08.s3.q1', gen: (r) => { const R = pick(r, [100, 220, 470, 1000]), C = pick(r, CS); return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F') }, ans: 1 / (2 * R * C), unit: 'rad/s' }; } },
      { t: 'q', id: 'ch08.q9', kind: 'mc', k: 'ch08.s3.q2', ok: 1 }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch08.s4.intro' }, convLab, { t: 'note', kind: 'tip', k: 'ch08.s4.note1' },
      { t: 'q', id: 'ch08.q10', kind: 'mc', k: 'ch08.s4.q1', ok: 2 }] },
  ],
};
