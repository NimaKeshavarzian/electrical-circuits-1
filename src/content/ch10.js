// Chapter 10: AC power. Text lives in locales/<code>/ch10.js.
import { part, chain, tex, num, lin, ser, cx, cadd, cdiv, cmul, cconj, cabs, cphase, rectTxt } from './kit.js';

const pick = (r, a) => r.pick(a);
const rad = (d) => (d * Math.PI) / 180;
const ph = (z) => ({ re: z.re, im: z.im });

// ---- 1. instantaneous / average power ----
const instLab = {
  t: 'lab', cap: 'ch10.s1.lab1',
  params: [{ k: 'Vm', l: 'V_m', min: 1, max: 20, step: 1, v: 10, u: 'V' }, { k: 'Im', l: 'I_m', min: 0.1, max: 5, step: 0.1, v: 2, u: 'A' }, { k: 'th', l: '\\theta', min: -90, max: 90, step: 5, v: 40, u: '°' }],
  out: (_, p) => {
    const t = lin(0, 2, 400), w = 2 * Math.PI, v = t.map((x) => p.Vm * Math.cos(w * x)), i = t.map((x) => p.Im * Math.cos(w * x - rad(p.th))), pw = t.map((_, k) => v[k] * i[k]);
    const P = 0.5 * p.Vm * p.Im * Math.cos(rad(p.th));
    return {
      readouts: [{ l: 'P=\\tfrac12V_mI_m\\cos\\theta', v: P, u: 'W' }, { l: 'V_{rms}I_{rms}', v: 0.5 * p.Vm * p.Im, u: 'VA' }, { l: 'pf=\\cos\\theta', txt: num(Math.cos(rad(p.th))) }, { l: 'p_{min}', v: Math.min(...pw), u: 'W' }],
      plots: [{ xl: 't/T', xu: '', yl: '', yu: '', h: 220, series: [ser('v', t, v, 1), ser('i·(scale)', t, i.map((x) => (x * p.Vm) / p.Im), 2), ser('p=vi', t, pw, 3)] }],
    };
  },
};

// ---- 2. complex power of a load ----
const loadCkt = (p) => chain(part('VAC', 'Vs', p.Vm), [], part('R', 'R1', p.R));
const cpLab = {
  t: 'lab', cap: 'ch10.s2.lab1',
  params: [{ k: 'Vrms', l: 'V_{rms}', min: 10, max: 240, step: 10, v: 120, u: 'V' }, { k: 'R', l: 'R', min: 5, max: 100, log: true, v: 20, u: 'Ω' }, { k: 'X', l: 'X', min: -100, max: 100, step: 5, v: 15, u: 'Ω' }],
  out: (_, p) => {
    const Z = cx(p.R, p.X), V = cx(p.Vrms, 0), I = cdiv(V, Z), S = cmul(V, cconj(I));
    return {
      readouts: [{ l: 'Z', c: Z, u: 'Ω' }, { l: 'I_{rms}', c: I, u: 'A' }, { l: 'P', v: S.re, u: 'W' }, { l: 'Q', v: S.im, u: 'var' }, { l: '|S|', v: cabs(S), u: 'VA' }, { l: 'pf', txt: num(S.re / cabs(S)) + (S.im >= 0 ? ' lagging' : ' leading') }],
      phasors: [{ unit: 'VA', title: 'ch10.s2.tri', items: [{ n: 'P', re: S.re, im: 0, c: 1 }, { n: 'jQ', re: 0, im: S.im, from: [S.re, 0], c: 2 }, { n: 'S', ...ph(S), c: 4 }] }],
    };
  },
};

// ---- 3. power-factor correction ----
const pfLab = {
  t: 'lab', cap: 'ch10.s3.lab1',
  params: [{ k: 'P', l: 'P', min: 1, max: 20, step: 1, v: 10, u: 'kW' }, { k: 'pf0', l: 'pf_{old}', min: 0.5, max: 0.95, step: 0.01, v: 0.7, u: '' }, { k: 'pf1', l: 'pf_{new}', min: 0.8, max: 1, step: 0.01, v: 0.95, u: '' }, { k: 'V', l: 'V_{rms}', min: 100, max: 400, step: 10, v: 230, u: 'V' }, { k: 'f', l: 'f', min: 50, max: 60, step: 10, v: 50, u: 'Hz' }],
  out: (_, p) => {
    const P = p.P * 1e3, Q0 = P * Math.tan(Math.acos(p.pf0)), Q1 = P * Math.tan(Math.acos(p.pf1)), Qc = Q0 - Q1, C = Qc / (2 * Math.PI * p.f * p.V * p.V);
    return {
      readouts: [{ l: 'Q_{old}', v: Q0, u: 'var' }, { l: 'Q_{new}', v: Q1, u: 'var' }, { l: 'Q_C=Q_{old}-Q_{new}', v: Qc, u: 'var' }, { l: 'C=\\dfrac{Q_C}{\\omega V^2}', v: C, u: 'F' }, { l: 'I_{old}', v: P / (p.V * p.pf0), u: 'A' }, { l: 'I_{new}', v: P / (p.V * p.pf1), u: 'A' }],
      phasors: [{ unit: 'VA', items: [{ n: 'P', re: P, im: 0, c: 1 }, { n: 'S_old', re: P, im: Q0, c: 3 }, { n: 'S_new', re: P, im: Q1, c: 4 }, { n: 'Q_C', re: 0, im: -Qc, from: [P, Q0], c: 2 }] }],
    };
  },
};

// ---- 4. maximum power transfer in AC ----
const mpLab = {
  t: 'lab', cap: 'ch10.s4.lab1',
  params: [{ k: 'Vm', l: 'V_{th,m}', min: 1, max: 20, step: 1, v: 10, u: 'V' }, { k: 'Rth', l: 'R_{th}', min: 5, max: 100, step: 5, v: 50, u: 'Ω' }, { k: 'Xth', l: 'X_{th}', min: -100, max: 100, step: 5, v: 30, u: 'Ω' }, { k: 'RL', l: 'R_L', min: 5, max: 200, step: 5, v: 50, u: 'Ω' }, { k: 'XL', l: 'X_L', min: -100, max: 100, step: 5, v: 0, u: 'Ω' }],
  out: (_, p) => {
    const Zt = cx(p.Rth, p.Xth), ZL = cx(p.RL, p.XL), I = cdiv(cx(p.Vm, 0), cadd(Zt, ZL)), P = 0.5 * cabs(I) ** 2 * p.RL;
    return { readouts: [{ l: 'I_m', c: I, u: 'A' }, { l: 'P_L=\\tfrac12|I|^2R_L', v: P, u: 'W' }, { l: 'Z_L^{*}=Z_{th}^{*}', txt: rectTxt(cx(p.Rth, -p.Xth), 'Ω') }, { l: 'P_{max}=\\dfrac{V_m^2}{8R_{th}}', v: p.Vm ** 2 / (8 * p.Rth), u: 'W' }] };
  },
};

export default {
  id: 'ch10',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch10.s1.intro' }, instLab,
      { t: 'q', id: 'ch10.q1', kind: 'num', k: 'ch10.s1.q1', gen: (r) => { const V = pick(r, [10, 20, 50]), I = pick(r, [1, 2, 4]), th = pick(r, [30, 45, 60]); return { vars: { V: tex(V, 'V'), I: tex(I, 'A'), th: String(th) }, ans: 0.5 * V * I * Math.cos(rad(th)), unit: 'W' }; } },
      { t: 'q', id: 'ch10.q2', kind: 'num', k: 'ch10.s1.q2', gen: (r) => { const V = pick(r, [12, 120, 230]), R = pick(r, [10, 25, 50]); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω') }, ans: (V * V) / R, unit: 'W' }; } }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch10.s2.intro' }, cpLab,
      { t: 'q', id: 'ch10.q3', kind: 'num', k: 'ch10.s2.q1', gen: (r) => { const V = pick(r, [120, 230]), R = pick(r, [20, 30, 40]), X = pick(r, [15, 30, 40]); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω'), X: tex(X, 'Ω') }, ans: (V * V * R) / (R * R + X * X), unit: 'W' }; } },
      { t: 'q', id: 'ch10.q4', kind: 'num', k: 'ch10.s2.q2', gen: (r) => { const V = pick(r, [120, 230]), R = pick(r, [20, 30, 40]), X = pick(r, [15, 30, 40]); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω'), X: tex(X, 'Ω') }, ans: (V * V * X) / (R * R + X * X), unit: 'var' }; } },
      { t: 'q', id: 'ch10.q5', kind: 'num', k: 'ch10.s2.q3', gen: (r) => { const P = pick(r, [300, 400, 600]), Q = pick(r, [400, 300, 800]); return { vars: { P: tex(P, 'W'), Q: tex(Q, 'var') }, ans: Math.hypot(P, Q), unit: 'VA' }; } },
      { t: 'q', id: 'ch10.q6', kind: 'mc', k: 'ch10.s2.q4', ok: 2 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch10.s3.intro' }, pfLab,
      { t: 'q', id: 'ch10.q7', kind: 'num', k: 'ch10.s3.q1', gen: (r) => { const P = pick(r, [2, 5, 10]), pf = pick(r, [0.6, 0.7, 0.8]); return { vars: { P: tex(P * 1e3, 'W'), pf: String(pf) }, ans: P * 1e3 * Math.tan(Math.acos(pf)), unit: 'var' }; } },
      { t: 'q', id: 'ch10.q8', kind: 'mc', k: 'ch10.s3.q2', ok: 1 }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch10.s4.intro' }, mpLab,
      { t: 'q', id: 'ch10.q9', kind: 'num', k: 'ch10.s4.q1', gen: (r) => { const V = pick(r, [10, 20, 40]), R = pick(r, [10, 20, 50]); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω') }, ans: (V * V) / (8 * R), unit: 'W' }; } }] },
  ],
};
