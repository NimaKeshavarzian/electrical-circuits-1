// Chapter 9: AC steady state (phasors, impedance, analysis, frequency response). Text lives in locales/<code>/ch09.js.
import { part, ladder, chain, sac, tex, num, lin, logspace, ser, db, cabs, cphase, cx, cadd, cdiv, cmul, cpolar, rectTxt } from './kit.js';

const pick = (r, a) => r.pick(a);
const rp = (k, l, v, lo = 10, hi = 10000) => ({ k, l, min: lo, max: hi, log: true, v, u: 'Ω' });
const rad = (d) => (d * Math.PI) / 180;
const ph = (z) => ({ re: z.re, im: z.im });

// ---- 1. phasors ----
const phasorLab = {
  t: 'lab', cap: 'ch09.s1.lab1',
  params: [{ k: 'A1', l: 'V_1', min: 1, max: 10, step: 1, v: 6, u: 'V' }, { k: 'A2', l: 'V_2', min: 1, max: 10, step: 1, v: 4, u: 'V' }, { k: 'p2', l: '\\varphi_2', min: -180, max: 180, step: 5, v: 60, u: '°' }, { k: 'f', l: 'f', min: 10, max: 1000, log: true, v: 50, u: 'Hz' }],
  out: (_, p) => {
    const w = 2 * Math.PI * p.f, T = 1 / p.f, t = lin(0, 2 * T, 400);
    const V1 = cpolar(p.A1, 0), V2 = cpolar(p.A2, p.p2), S = cadd(V1, V2);
    return {
      readouts: [{ l: '\\omega=2\\pi f', v: w, u: 'rad/s' }, { l: 'T=1/f', v: T, u: 's' }, { l: 'V_{1,rms}', v: p.A1 / Math.SQRT2, u: 'V' }, { l: 'V_1+V_2\\ (\\text{phasor sum})', c: S, u: 'V' },
        { l: '\\text{phase of }v_2', txt: p.p2 > 0 ? 'ch09.lead' : p.p2 < 0 ? 'ch09.lag' : 'ch09.inphase' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 220, series: [ser('v₁', t, t.map((x) => p.A1 * Math.cos(w * x)), 1), ser('v₂', t, t.map((x) => p.A2 * Math.cos(w * x + rad(p.p2))), 2), ser('v₁+v₂', t, t.map((x) => p.A1 * Math.cos(w * x) + p.A2 * Math.cos(w * x + rad(p.p2))), 3, true)] }],
      phasors: [{ unit: 'V', items: [{ n: 'V₁', ...ph(V1) }, { n: 'V₂', ...ph(V2) }, { n: 'V₁+V₂', ...ph(S), c: 3 }] }],
    };
  },
};

// ---- 2. impedance, series RLC ----
const rlcCkt = (p) => chain(part('VAC', 'Vs', p.Vm), [part('R', 'R1', p.R), part('L', 'L1', p.L)], part('C', 'C1', p.C));
const impLab = {
  t: 'lab', cap: 'ch09.s2.lab1',
  params: [{ k: 'Vm', l: 'V_m', min: 1, max: 10, step: 1, v: 10, u: 'V' }, rp('R', 'R', 100), { k: 'L', l: 'L', min: 1e-3, max: 100e-3, log: true, v: 10e-3, u: 'H' }, { k: 'C', l: 'C', min: 1e-6, max: 100e-6, log: true, v: 10e-6, u: 'F' }, { k: 'f', l: 'f', min: 10, max: 5000, log: true, v: 500, u: 'Hz' }],
  sim: { type: 'ac', f: (p) => p.f },
  build: rlcCkt,
  show: { n: ['in', 'A', 'B'], i: ['R1'] },
  out: (r, p) => {
    const w = 2 * Math.PI * p.f, ZR = cx(p.R, 0), ZL = cx(0, w * p.L), ZC = cx(0, -1 / (w * p.C)), Z = cadd(cadd(ZR, ZL), ZC), I = cdiv(cx(p.Vm, 0), Z);
    const VR = r.vd.R1, VL = r.vd.L1, VC = r.vd.C1, VLb = { from: [VR.re, VR.im] }, VCb = { from: [VR.re + VL.re, VR.im + VL.im] };
    return {
      readouts: [{ l: 'Z_R', txt: rectTxt(ZR, 'Ω') }, { l: 'Z_L=j\\omega L', txt: rectTxt(ZL, 'Ω') }, { l: 'Z_C=1/j\\omega C', txt: rectTxt(ZC, 'Ω') }, { l: 'Z=Z_R+Z_L+Z_C', c: Z, u: 'Ω' }, { l: 'I=V/Z', c: I, u: 'A' }, { l: 'I\\ (\\text{solver})', c: r.i.R1, u: 'A' }, { l: 'f_0=\\tfrac1{2\\pi\\sqrt{LC}}', v: 1 / (2 * Math.PI * Math.sqrt(p.L * p.C)), u: 'Hz' }],
      phasors: [{ unit: 'V', title: 'ch09.s2.phasors', items: [{ n: 'V_R', ...ph(VR) }, { n: 'V_L', ...ph(VL), ...VLb }, { n: 'V_C', ...ph(VC), ...VCb }, { n: 'V_s', re: p.Vm, im: 0, c: 4 }] }],
    };
  },
};

// ---- 3. AC analysis methods: Thevenin ----
const thCkt = (p) => ladder(part('VAC', 'Vs', p.Vm), [['s', part('R', 'R1', p.R1)], ['p', part('C', 'C1', p.C)], ['p', part('R', 'RL', p.RL)]], { step: 6 });
const thLab = {
  t: 'lab', cap: 'ch09.s3.lab1',
  params: [{ k: 'Vm', l: 'V_m', min: 1, max: 10, step: 1, v: 10, u: 'V' }, rp('R1', 'R_1', 1000, 100, 10000), { k: 'C', l: 'C', min: 0.1e-6, max: 10e-6, log: true, v: 1e-6, u: 'F' }, rp('RL', 'R_L', 1000, 100, 10000), { k: 'f', l: 'f', min: 10, max: 5000, log: true, v: 200, u: 'Hz' }],
  sim: { type: 'ac', f: (p) => p.f },
  build: thCkt,
  show: { n: ['out'], i: ['RL'] },
  out: (r, p) => {
    const w = 2 * Math.PI * p.f, ZC = cx(0, -1 / (w * p.C)), R1 = cx(p.R1, 0), Vs = cx(p.Vm, 0);
    const Vth = cdiv(cmul(Vs, ZC), cadd(R1, ZC)), Zth = cdiv(cmul(R1, ZC), cadd(R1, ZC)), IL = cdiv(Vth, cadd(Zth, cx(p.RL, 0)));
    return { readouts: [{ l: 'V_{th}=V_s\\dfrac{Z_C}{R_1+Z_C}', c: Vth, u: 'V' }, { l: 'Z_{th}=R_1\\parallel Z_C', c: Zth, u: 'Ω' }, { l: 'I_L=\\dfrac{V_{th}}{Z_{th}+R_L}', c: IL, u: 'A' }, { l: 'I_L\\ (\\text{solver})', c: r.i.RL, u: 'A' }] };
  },
};

// ---- 4. frequency response: series RLC band-pass ----
const bpCkt = (p) => chain(part('VAC', 'Vin', 1), [part('L', 'L1', p.L), part('C', 'C1', p.C)], part('R', 'R1', p.R));
const bpLab = {
  t: 'lab', cap: 'ch09.s4.lab1',
  params: [rp('R', 'R', 50, 5, 1000), { k: 'L', l: 'L', min: 1e-3, max: 100e-3, log: true, v: 10e-3, u: 'H' }, { k: 'C', l: 'C', min: 1e-6, max: 100e-6, log: true, v: 10e-6, u: 'F' }],
  sim: { type: 'ac', f: (p) => 1 / (2 * Math.PI * Math.sqrt(p.L * p.C)) },
  build: bpCkt,
  show: { n: ['out'] },
  out: (r, p) => {
    const f0 = 1 / (2 * Math.PI * Math.sqrt(p.L * p.C)), Q = (2 * Math.PI * f0 * p.L) / p.R, BW = p.R / (2 * Math.PI * p.L);
    const f = logspace(f0 / 20, f0 * 20, 200), g = f.map((x) => sac(bpCkt(p), x).v.out);
    return {
      readouts: [{ l: 'f_0', v: f0, u: 'Hz' }, { l: 'Q=\\omega_0L/R', txt: num(Q) }, { l: 'B=f_0/Q=R/2\\pi L', v: BW, u: 'Hz' }, { l: '|H(f_0)|', txt: num(cabs(r.v.out)) }],
      plots: [{ xl: 'f', xu: 'Hz', yl: '|H|', yu: 'dB', logx: true, h: 220, series: [ser('gain', f, g.map((z) => db(cabs(z))), 1)], marks: [{ x: f0, label: 'f₀' }] },
        { xl: 'f', xu: 'Hz', yl: 'phase', yu: '°', logx: true, h: 160, series: [ser('phase', f, g.map((z) => cphase(z)), 2)], marks: [{ x: f0, label: 'f₀' }] }],
    };
  },
};

export default {
  id: 'ch09',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch09.s1.intro' }, phasorLab,
      { t: 'q', id: 'ch09.q1', kind: 'num', k: 'ch09.s1.q1', gen: (r) => { const A = pick(r, [10, 12, 100, 170, 311]); return { vars: { A: tex(A, 'V') }, ans: A / Math.SQRT2, unit: 'V' }; } },
      { t: 'q', id: 'ch09.q2', kind: 'num', k: 'ch09.s1.q2', gen: (r) => { const f = pick(r, [50, 60, 400, 1000]); return { vars: { f: tex(f, 'Hz') }, ans: 2 * Math.PI * f, unit: 'rad/s' }; } },
      { t: 'q', id: 'ch09.q3', kind: 'num', k: 'ch09.s1.q3', gen: (r) => { const a = pick(r, [3, 6, 8]), b = pick(r, [4, 8, 6]); return { vars: { a: tex(a, 'V'), b: tex(b, 'V') }, ans: Math.hypot(a, b), unit: 'V' }; } }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch09.s2.intro' }, impLab, { t: 'note', kind: 'key', k: 'ch09.s2.note1' },
      { t: 'q', id: 'ch09.q4', kind: 'num', k: 'ch09.s2.q1', gen: (r) => { const L = pick(r, [1e-3, 10e-3, 47e-3, 100e-3]), f = pick(r, [50, 100, 500, 1000]); return { vars: { L: tex(L, 'H'), f: tex(f, 'Hz') }, ans: 2 * Math.PI * f * L, unit: 'Ω' }; } },
      { t: 'q', id: 'ch09.q5', kind: 'num', k: 'ch09.s2.q2', gen: (r) => { const C = pick(r, [1e-6, 4.7e-6, 10e-6, 100e-6]), f = pick(r, [50, 100, 500, 1000]); return { vars: { C: tex(C, 'F'), f: tex(f, 'Hz') }, ans: 1 / (2 * Math.PI * f * C), unit: 'Ω' }; } },
      { t: 'q', id: 'ch09.q6', kind: 'num', k: 'ch09.s2.q3', gen: (r) => { const R = pick(r, [30, 40, 60, 80]), X = pick(r, [40, 30, 80, 60]); return { vars: { R: tex(R, 'Ω'), X: tex(X, 'Ω') }, ans: Math.hypot(R, X), unit: 'Ω' }; } },
      { t: 'q', id: 'ch09.q7', kind: 'num', k: 'ch09.s2.q4', gen: (r) => { const R = pick(r, [10, 20, 50]), X = pick(r, [10, 20, 50]), s = pick(r, [1, -1]); return { vars: { R: tex(R, 'Ω'), X: tex(s * X, 'Ω') }, ans: (Math.atan2(s * X, R) * 180) / Math.PI, unit: '°' }; } },
      { t: 'q', id: 'ch09.q8', kind: 'mc', k: 'ch09.s2.q5', ok: 1 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch09.s3.intro' }, thLab,
      { t: 'q', id: 'ch09.q9', kind: 'num', k: 'ch09.s3.q1', gen: (r) => { const R = pick(r, [100, 200, 500]), X = pick(r, [100, 200, 500]), V = pick(r, [10, 20]); return { vars: { R: tex(R, 'Ω'), X: tex(X, 'Ω'), V: tex(V, 'V') }, ans: V / Math.hypot(R, X), unit: 'A' }; } },
      { t: 'q', id: 'ch09.q10', kind: 'num', k: 'ch09.s3.q2', gen: (r) => { const R = pick(r, [100, 200, 500]), X = pick(r, [100, 200, 500]); return { vars: { R: tex(R, 'Ω'), X: tex(X, 'Ω') }, ans: X / Math.hypot(R, X), unit: '' }; } }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch09.s4.intro' }, bpLab,
      { t: 'q', id: 'ch09.q11', kind: 'num', k: 'ch09.s4.q1', gen: (r) => { const L = pick(r, [1e-3, 10e-3, 47e-3]), C = pick(r, [1e-6, 4.7e-6, 10e-6]); return { vars: { L: tex(L, 'H'), C: tex(C, 'F') }, ans: 1 / (2 * Math.PI * Math.sqrt(L * C)), unit: 'Hz' }; } },
      { t: 'q', id: 'ch09.q12', kind: 'num', k: 'ch09.s4.q2', gen: (r) => { const R = pick(r, [10, 22, 47]), V = pick(r, [5, 10, 12]); return { vars: { R: tex(R, 'Ω'), V: tex(V, 'V') }, ans: V / R, unit: 'A' }; } },
      { t: 'q', id: 'ch09.q13', kind: 'mc', k: 'ch09.s4.q3', ok: 0 }] },
  ],
};
