// Chapter 6: Capacitors and inductors. Text lives in locales/<code>/ch06.js.
import { part, chain, ladder, sdc, tex, num, lin, ser } from './kit.js';

const pick = (r, a) => r.pick(a);
const CS = [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6];
const LS = [1e-3, 2.2e-3, 4.7e-3, 10e-3, 22e-3];
const sinW = (amp, f) => ({ k: 'sin', off: 0, amp, f, ph: 0 });

const capLab = {
  t: 'lab', cap: 'ch06.s1.lab1',
  params: [{ k: 'C', l: 'C', min: 1e-6, max: 100e-6, log: true, v: 10e-6, u: 'F' }, { k: 'f', l: 'f', min: 100, max: 2000, log: true, v: 500, u: 'Hz' }, { k: 'A', l: 'V_m', min: 1, max: 10, step: 1, v: 5, u: 'V' }],
  sim: { type: 'tran', tstop: (p) => 2 / p.f },
  build: (p) => chain(part('V', 'V1', 0, { w: sinW(p.A, p.f) }), [], part('C', 'C1', p.C)),
  show: { n: ['in'], i: ['C1'] },
  out: (r, p) => ({
    readouts: [{ l: 'I_m=\\omega C V_m', v: 2 * Math.PI * p.f * p.C * p.A, u: 'A' }, { l: 'i_{max}\\ (\\text{solver})', v: Math.max(...r.i.C1), u: 'A' }],
    plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 170, series: [ser('v_C', r.t, r.v.in, 1)] }, { xl: 't', xu: 's', yl: 'i', yu: 'A', h: 170, series: [ser('i_C', r.t, r.i.C1, 2)] }],
  }),
};

const indLab = {
  t: 'lab', cap: 'ch06.s2.lab1',
  params: [{ k: 'L', l: 'L', min: 1e-3, max: 100e-3, log: true, v: 10e-3, u: 'H' }, { k: 'f', l: 'f', min: 100, max: 2000, log: true, v: 500, u: 'Hz' }, { k: 'A', l: 'I_m', min: 0.1, max: 1, step: 0.1, v: 0.5, u: 'A' }],
  sim: { type: 'tran', tstop: (p) => 2 / p.f },
  build: (p) => chain(part('I', 'I1', 0, { up: true, w: sinW(p.A, p.f) }), [], part('L', 'L1', p.L)),
  show: { n: ['in'], i: ['L1'] },
  out: (r, p) => ({
    readouts: [{ l: 'V_m=\\omega L I_m', v: 2 * Math.PI * p.f * p.L * p.A, u: 'V' }, { l: 'v_{max}\\ (\\text{solver})', v: Math.max(...r.v.in), u: 'V' }],
    plots: [{ xl: 't', xu: 's', yl: 'i', yu: 'A', h: 170, series: [ser('i_L', r.t, r.i.L1, 1)] }, { xl: 't', xu: 's', yl: 'v', yu: 'V', h: 170, series: [ser('v_L', r.t, r.v.in, 2)] }],
  }),
};

const dcNet = (p) => ladder(part('V', 'V1', p.V), [['s', part('R', 'R1', p.R1)], ['p', part('C', 'C1', p.C)], ['s', part('L', 'L1', p.L)], ['p', part('R', 'R2', p.R2)]], { step: 5, last: null });
const steady = {
  t: 'lab', cap: 'ch06.s3.lab1',
  params: [{ k: 'V', l: 'V_s', min: 1, max: 24, step: 1, v: 12, u: 'V' }, { k: 'R1', l: 'R_1', min: 100, max: 10000, log: true, v: 1000, u: 'Ω' }, { k: 'R2', l: 'R_2', min: 100, max: 10000, log: true, v: 2000, u: 'Ω' },
    { k: 'C', l: 'C', min: 1e-6, max: 100e-6, log: true, v: 10e-6, u: 'F' }, { k: 'L', l: 'L', min: 1e-3, max: 100e-3, log: true, v: 10e-3, u: 'H' }],
  build: dcNet,
  show: { n: ['A', 'B'], i: ['R1', 'L1'] },
  out: (r, p) => {
    const i = p.V / (p.R1 + p.R2), vC = i * p.R2;
    return { readouts: [{ l: 'i=V_s/(R_1+R_2)', v: i, u: 'A' }, { l: 'v_C=iR_2', v: vC, u: 'V' }, { l: 'W_C=\\tfrac12Cv_C^2', v: 0.5 * p.C * vC * vC, u: 'J' }, { l: 'W_L=\\tfrac12Li^2', v: 0.5 * p.L * i * i, u: 'J' }, { l: 'v_C\\ (\\text{solver})', v: r.vd.C1, u: 'V' }] };
  },
};

export default {
  id: 'ch06',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch06.s1.intro' }, capLab,
      { t: 'q', id: 'ch06.q1', kind: 'num', k: 'ch06.s1.q1', gen: (r) => { const C = pick(r, CS), d = pick(r, [100, 200, 500, 1000]); return { vars: { C: tex(C, 'F'), d: tex(d, 'V/s') }, ans: C * d, unit: 'A' }; } },
      { t: 'q', id: 'ch06.q2', kind: 'num', k: 'ch06.s1.q2', gen: (r) => { const C = pick(r, CS), V = pick(r, [5, 12, 24]); return { vars: { C: tex(C, 'F'), V: tex(V, 'V') }, ans: 0.5 * C * V * V, unit: 'J' }; } },
      { t: 'q', id: 'ch06.q3', kind: 'num', k: 'ch06.s1.q3', gen: (r) => { const a = pick(r, CS), b = pick(r, CS); return { vars: { a: tex(a, 'F'), b: tex(b, 'F') }, ans: a + b, unit: 'F' }; } },
      { t: 'q', id: 'ch06.q4', kind: 'num', k: 'ch06.s1.q4', gen: (r) => { const a = pick(r, CS), b = pick(r, CS); return { vars: { a: tex(a, 'F'), b: tex(b, 'F') }, ans: (a * b) / (a + b), unit: 'F' }; } }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch06.s2.intro' }, indLab,
      { t: 'q', id: 'ch06.q5', kind: 'num', k: 'ch06.s2.q1', gen: (r) => { const L = pick(r, LS), d = pick(r, [10, 50, 100, 500]); return { vars: { L: tex(L, 'H'), d: tex(d, 'A/s') }, ans: L * d, unit: 'V' }; } },
      { t: 'q', id: 'ch06.q6', kind: 'num', k: 'ch06.s2.q2', gen: (r) => { const L = pick(r, LS), I = pick(r, [0.5, 1, 2]); return { vars: { L: tex(L, 'H'), I: tex(I, 'A') }, ans: 0.5 * L * I * I, unit: 'J' }; } },
      { t: 'q', id: 'ch06.q7', kind: 'num', k: 'ch06.s2.q3', gen: (r) => { const a = pick(r, LS), b = pick(r, LS); return { vars: { a: tex(a, 'H'), b: tex(b, 'H') }, ans: (a * b) / (a + b), unit: 'H' }; } }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch06.s3.intro' }, steady,
      { t: 'q', id: 'ch06.q8', kind: 'mc', k: 'ch06.s3.q1', ok: 1 },
      { t: 'q', id: 'ch06.q9', kind: 'mc', k: 'ch06.s3.q2', ok: 0 }] },
  ],
};
