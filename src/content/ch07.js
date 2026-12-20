// Chapter 7: First-order circuits. Text lives in locales/<code>/ch07.js.
import { P, part, S, W, GND, chain, sdc, tex, num, ser } from './kit.js';

const pick = (r, a) => r.pick(a);
const RS = [470, 1000, 2200, 4700, 10000];
const CS = [1e-6, 2.2e-6, 4.7e-6, 10e-6];
const LS = [10e-3, 22e-3, 47e-3, 100e-3];
const step = (v1) => ({ k: 'step', t0: 0, v0: 0, v1 });
const ev = (t, f) => Array.from(t, f);
const rParam = (v = 1000) => ({ k: 'R', l: 'R', min: 100, max: 10000, log: true, v, u: 'Ω' });
const cParam = (v = 10e-6) => ({ k: 'C', l: 'C', min: 1e-6, max: 100e-6, log: true, v, u: 'F' });
const lParam = (v = 0.1) => ({ k: 'L', l: 'L', min: 10e-3, max: 1, log: true, v, u: 'H' });
const vParam = (k, l, v, lo = -10, hi = 10) => ({ k, l, min: lo, max: hi, step: 1, v, u: 'V' });

const rcNat = (p) => S([P('C', 'C1', [0, 0], [0, 6], p.C, { ic: p.V0 }), P('R', 'R1', [6, 0], [6, 6], p.R), GND([0, 6])], [W([0, 0], [6, 0]), W([0, 6], [6, 6])], { out: [0, 0] });
const natural = {
  t: 'lab', cap: 'ch07.s1.lab1',
  params: [vParam('V0', 'V_0', 10, 1, 10), rParam(), cParam()],
  sim: { type: 'tran', tstop: (p) => 5 * p.R * p.C },
  build: rcNat,
  show: { n: ['out'], i: ['R1'] },
  out: (r, p) => {
    const tau = p.R * p.C;
    return {
      readouts: [{ l: '\\tau=RC', v: tau, u: 's' }, { l: 'v(\\tau)=0.368\\,V_0', v: p.V0 * Math.exp(-1), u: 'V' }, { l: 'v(\\tau)\\ (\\text{solver})', v: r.v.out[Math.round((r.t.length - 1) / 5)], u: 'V' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('simulated', r.t, r.v.out, 1), ser('V₀e^{−t/τ}', r.t, ev(r.t, (t) => p.V0 * Math.exp(-t / tau)), 2, true)], marks: [{ x: tau, label: 'τ' }, { x: 5 * tau, label: '5τ' }] }],
    };
  },
};

const rcStep = (p) => chain(part('V', 'V1', 0, { w: step(p.Vs) }), [part('R', 'R1', p.R)], part('C', 'C1', p.C, { ic: p.V0 }));
const stepLab = {
  t: 'lab', cap: 'ch07.s2.lab1',
  params: [vParam('Vs', 'V_s', 10), vParam('V0', 'V_0', 0), rParam(), cParam()],
  sim: { type: 'tran', tstop: (p) => 5 * p.R * p.C },
  build: rcStep,
  show: { n: ['in', 'out'], i: ['R1'] },
  out: (r, p) => {
    const tau = p.R * p.C, f = (t) => p.Vs + (p.V0 - p.Vs) * Math.exp(-t / tau);
    return {
      readouts: [{ l: '\\tau', v: tau, u: 's' }, { l: 'v(\\infty)=V_s', v: p.Vs, u: 'V' }, { l: 'v(0^+)=V_0', v: p.V0, u: 'V' }, { l: 'i(0^+)=(V_s-V_0)/R', v: (p.Vs - p.V0) / p.R, u: 'A' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('v_C simulated', r.t, r.v.out, 1), ser('V_s+(V_0−V_s)e^{−t/τ}', r.t, ev(r.t, f), 2, true), ser('v_in', r.t, r.v.in, 3)], marks: [{ x: tau, label: 'τ' }] }],
    };
  },
};

const rlStep = (p) => chain(part('V', 'V1', 0, { w: step(p.Vs) }), [part('R', 'R1', p.R)], part('L', 'L1', p.L, { ic: p.I0 }));
const rlLab = {
  t: 'lab', cap: 'ch07.s3.lab1',
  params: [vParam('Vs', 'V_s', 10), { k: 'I0', l: 'I_0', min: 0, max: 0.02, step: 0.002, v: 0, u: 'A' }, rParam(), lParam(0.1)],
  sim: { type: 'tran', tstop: (p) => 5 * p.L / p.R },
  build: rlStep,
  show: { n: ['out'], i: ['L1'] },
  out: (r, p) => {
    const tau = p.L / p.R, inf = p.Vs / p.R;
    return {
      readouts: [{ l: '\\tau=L/R', v: tau, u: 's' }, { l: 'i(\\infty)=V_s/R', v: inf, u: 'A' }, { l: 'v_L(0^+)=V_s-RI_0', v: p.Vs - p.R * p.I0, u: 'V' }],
      plots: [{ xl: 't', xu: 's', yl: 'i', yu: 'A', h: 200, series: [ser('i_L simulated', r.t, r.i.L1, 1), ser('formula', r.t, ev(r.t, (t) => inf + (p.I0 - inf) * Math.exp(-t / tau)), 2, true)], marks: [{ x: tau, label: 'τ' }] },
        { xl: 't', xu: 's', yl: 'v', yu: 'V', h: 170, series: [ser('v_L', r.t, r.v.out, 3)] }],
    };
  },
};

const pulseCkt = (p) => chain(part('V', 'V1', 0, { w: { k: 'pulse', v0: 0, v1: p.Vp, t0: 0, tw: p.tw * p.R * p.C } }), [part('R', 'R1', p.R)], part('C', 'C1', p.C));
const pulseLab = {
  t: 'lab', cap: 'ch07.s4.lab1',
  params: [vParam('Vp', 'V_p', 5, 1, 10), { k: 'tw', l: 't_w/\\tau', min: 0.02, max: 5, log: true, v: 0.1, u: '' }, rParam(), cParam(2.2e-6)],
  sim: { type: 'tran', tstop: (p) => (p.tw + 5) * p.R * p.C },
  build: pulseCkt,
  show: { n: ['in', 'out'] },
  out: (r, p) => {
    const tau = p.R * p.C, area = p.Vp * p.tw * tau;
    return {
      readouts: [{ l: '\\text{pulse area }A=V_pt_w', v: area, u: 'V·s' }, { l: 'A/\\tau', v: area / tau, u: 'V' }, { l: 'v_{max}', v: Math.max(...r.v.out), u: 'V' }],
      plots: [{ xl: 't', xu: 's', yl: 'v', yu: 'V', h: 230, series: [ser('v_in', r.t, r.v.in, 3), ser('v_out', r.t, r.v.out, 1), ser('A·h(t)', r.t, ev(r.t, (t) => (area / tau) * Math.exp(-t / tau)), 2, true)], marks: [{ x: tau, label: 'τ' }] }],
    };
  },
};

export default {
  id: 'ch07',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch07.s1.intro' }, natural,
      { t: 'q', id: 'ch07.q1', kind: 'num', k: 'ch07.s1.q1', gen: (r) => { const R = pick(r, RS), C = pick(r, CS); return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F') }, ans: R * C, unit: 's' }; } },
      { t: 'q', id: 'ch07.q2', kind: 'num', k: 'ch07.s1.q2', gen: (r) => { const R = pick(r, RS), C = pick(r, CS), V0 = pick(r, [5, 10, 12]), k = pick(r, [1, 2, 3]); const tau = R * C; return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F'), V0: tex(V0, 'V'), t: tex(k * tau, 's') }, ans: V0 * Math.exp(-k), unit: 'V' }; } },
      { t: 'q', id: 'ch07.q3', kind: 'num', k: 'ch07.s1.q3', gen: (r) => { const R = pick(r, RS), C = pick(r, CS); return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F') }, ans: R * C * Math.log(10), unit: 's' }; } },
      { t: 'q', id: 'ch07.q4', kind: 'mc', k: 'ch07.s1.q4', ok: 2 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch07.s2.intro' }, stepLab,
      { t: 'q', id: 'ch07.q5', kind: 'num', k: 'ch07.s2.q1', gen: (r) => { const R = pick(r, RS), C = pick(r, CS), Vs = pick(r, [5, 10, 12]), k = pick(r, [1, 2, 3]); return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F'), Vs: tex(Vs, 'V'), t: tex(k * R * C, 's') }, ans: Vs * (1 - Math.exp(-k)), unit: 'V' }; } },
      { t: 'q', id: 'ch07.q6', kind: 'num', k: 'ch07.s2.q2', gen: (r) => { const R = pick(r, RS), C = pick(r, CS), Vs = pick(r, [10, 12]), V0 = pick(r, [2, 4, 6]), k = pick(r, [1, 2]); return { vars: { R: tex(R, 'Ω'), C: tex(C, 'F'), Vs: tex(Vs, 'V'), V0: tex(V0, 'V'), t: tex(k * R * C, 's') }, ans: Vs + (V0 - Vs) * Math.exp(-k), unit: 'V' }; } },
      { t: 'q', id: 'ch07.q7', kind: 'num', k: 'ch07.s2.q3', gen: (r) => { const R = pick(r, RS), Vs = pick(r, [5, 10, 12]); return { vars: { R: tex(R, 'Ω'), Vs: tex(Vs, 'V') }, ans: Vs / R, unit: 'A' }; } }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch07.s3.intro' }, rlLab,
      { t: 'q', id: 'ch07.q8', kind: 'num', k: 'ch07.s3.q1', gen: (r) => { const R = pick(r, RS), L = pick(r, LS); return { vars: { R: tex(R, 'Ω'), L: tex(L, 'H') }, ans: L / R, unit: 's' }; } },
      { t: 'q', id: 'ch07.q9', kind: 'num', k: 'ch07.s3.q2', gen: (r) => { const R = pick(r, RS), L = pick(r, LS), Vs = pick(r, [5, 10, 12]), k = pick(r, [1, 2, 3]); return { vars: { R: tex(R, 'Ω'), L: tex(L, 'H'), Vs: tex(Vs, 'V'), t: tex((k * L) / R, 's') }, ans: (Vs / R) * (1 - Math.exp(-k)), unit: 'A' }; } }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch07.s4.intro' }, pulseLab, { t: 'note', kind: 'tip', k: 'ch07.s4.note1' },
      { t: 'q', id: 'ch07.q10', kind: 'mc', k: 'ch07.s4.q1', ok: 0 }] },
  ],
};
