// Chapter 1: Standard functions. Text lives in locales/<code>/ch01.js under the same keys.
import { lin, sample, ser, cumtrapz, tex, rng } from './kit.js';

const T = lin(-1, 6, 1401);
const FN = {
  const: (p) => () => p.A,
  sin: (p) => (t) => p.A * Math.sin(2 * Math.PI * p.f * (t - p.t0)),
  step: (p) => (t) => (t >= p.t0 ? p.A : 0),
  pulse: (p) => (t) => (t >= p.t0 && t < p.t0 + p.w ? p.A : 0),
  ramp: (p) => (t) => (t >= p.t0 ? p.A * (t - p.t0) : 0),
  impulse: () => () => 0,
};
const EQ = {
  const: 'f(t)=A',
  sin: 'f(t)=A\\sin\\!\\big(2\\pi f\\,(t-t_0)\\big)',
  step: 'f(t)=A\\,u(t-t_0)',
  pulse: 'f(t)=A\\,[\\,u(t-t_0)-u(t-t_0-w)\\,]',
  ramp: 'f(t)=A\\,(t-t_0)\\,u(t-t_0)',
  impulse: 'f(t)=A\\,\\delta(t-t_0)',
};

const explorer = {
  t: 'lab', cap: 'ch01.s1.lab1',
  params: [
    { k: 'fn', type: 'select', l: 'f(t)', v: 'step', opts: Object.keys(FN).map((k) => [k, 'ch01.s1.opt.' + k]) },
    { k: 'A', l: 'A', min: -5, max: 5, step: 0.5, v: 2 },
    { k: 't0', l: 't_0', min: 0, max: 3, step: 0.25, v: 1, u: 's' },
    { k: 'f', l: 'f', min: 0.25, max: 3, step: 0.25, v: 1, u: 'Hz' },
    { k: 'w', l: 'w', min: 0.25, max: 3, step: 0.25, v: 1.5, u: 's' },
  ],
  out: (_, p) => {
    const f = FN[p.fn](p), y = sample(T, f);
    const imp = p.fn === 'impulse';
    return {
      text: `$$${EQ[p.fn]}$$`,
      readouts: imp ? [] : [{ l: 'f(2\\,\\mathrm{s})', v: f(2) }, ...(p.fn === 'sin' ? [{ l: 'T', v: 1 / p.f, u: 's' }] : [])],
      plots: [{ xl: 't', xu: 's', yl: 'f', h: 230, series: [ser('f(t)', T, y, 1)], arrows: imp ? [{ x: p.t0, h: p.A, label: p.A + 'δ' }] : [], yr: imp ? [Math.min(0, p.A) - 1, Math.max(0, p.A) + 1] : undefined }],
    };
  },
};

const operations = {
  t: 'lab', cap: 'ch01.s2.lab1',
  params: [
    { k: 'op', type: 'select', l: '', v: 'pulse', opts: [['pulse', 'ch01.s2.opt.pulse'], ['switched', 'ch01.s2.opt.switched']] },
    { k: 'A', l: 'A', min: 0.5, max: 4, step: 0.5, v: 2 },
    { k: 't1', l: 't_1', min: 0, max: 3, step: 0.25, v: 1, u: 's' },
    { k: 't2', l: 't_2', min: 0.25, max: 5, step: 0.25, v: 3, u: 's' },
  ],
  out: (_, p) => {
    const u = (t) => (t >= 0 ? 1 : 0);
    if (p.op === 'pulse') {
      const a = sample(T, (t) => p.A * u(t - p.t1)), b = sample(T, (t) => -p.A * u(t - p.t2));
      return {
        text: `$$f(t)=A\\,u(t-t_1)\\;-\\;A\\,u(t-t_2)$$`,
        readouts: [{ l: '\\text{area}', v: p.t2 > p.t1 ? p.A * (p.t2 - p.t1) : 0 }],
        plots: [{ xl: 't', xu: 's', h: 230, series: [ser('A u(t−t₁)', T, a, 2, true), ser('−A u(t−t₂)', T, b, 3, true), ser('sum', T, a.map((v, i) => v + b[i]), 1)] }],
      };
    }
    const s = sample(T, (t) => p.A * Math.sin(2 * Math.PI * t)), g = sample(T, (t) => u(t - p.t1));
    return {
      text: `$$f(t)=A\\sin(2\\pi t)\\cdot u(t-t_1)$$`,
      plots: [{ xl: 't', xu: 's', h: 230, series: [ser('A sin 2πt', T, s, 2, true), ser('u(t−t₁)', T, g, 3, true), ser('product', T, s.map((v, i) => v * g[i]), 1)] }],
    };
  },
};

const calculus = {
  t: 'lab', cap: 'ch01.s3.lab1',
  params: [
    { k: 'fn', type: 'select', l: 'f(t)', v: 'ramp', opts: ['ramp', 'pulse', 'sin', 'step'].map((k) => [k, 'ch01.s1.opt.' + k]) },
    { k: 'A', l: 'A', min: 1, max: 5, step: 0.5, v: 2 },
    { k: 't0', l: 't_0', min: 0, max: 3, step: 0.25, v: 1, u: 's' },
  ],
  out: (_, p) => {
    const q = { ...p, w: 1, f: 1 }, f = sample(T, FN[p.fn](q)), int = cumtrapz(T, f);
    let df = new Array(T.length).fill(0), arrows = [];
    if (p.fn === 'ramp') df = sample(T, (t) => (t >= p.t0 ? p.A : 0));
    if (p.fn === 'sin') df = sample(T, (t) => 2 * Math.PI * p.A * Math.cos(2 * Math.PI * (t - p.t0)));
    if (p.fn === 'step') arrows = [{ x: p.t0, h: p.A, label: p.A + 'δ' }];
    if (p.fn === 'pulse') arrows = [{ x: p.t0, h: p.A, label: '+' + p.A + 'δ' }, { x: p.t0 + 1, h: -p.A, label: '−' + p.A + 'δ' }];
    const hi = Math.max(0, ...df, ...arrows.map((a) => a.h)), lo = Math.min(0, ...df, ...arrows.map((a) => a.h));
    return {
      plots: [
        { title: 'f(t) and its integral', xl: 't', xu: 's', h: 210, series: [ser('f(t)', T, f, 1), ser('∫f dt', T, int, 2, true)] },
        { title: 'df/dt', xl: 't', xu: 's', h: 190, series: [ser('df/dt', T, df, 3)], arrows, yr: [lo - 0.15 * (hi - lo || 1), hi + 0.15 * (hi - lo || 1)] },
      ],
    };
  },
};

export default {
  id: 'ch01',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch01.s1.intro' }, explorer, { t: 'note', kind: 'key', k: 'ch01.s1.note1' },
      { t: 'q', id: 'ch01.q1', kind: 'mc', k: 'ch01.s1.q1', ok: 1 },
      { t: 'q', id: 'ch01.q2', kind: 'num', k: 'ch01.s1.q2', gen: (r) => { const A = r.int(2, 5), t0 = r.int(1, 3), t = t0 + r.int(2, 5); return { vars: { A, t0, t }, ans: A * (t - t0), unit: '' }; } }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch01.s2.intro' }, operations,
      { t: 'q', id: 'ch01.q3', kind: 'num', k: 'ch01.s2.q1', gen: (r) => { const A = r.int(2, 9), w = r.int(2, 6); return { vars: { A, w }, ans: A * w, unit: '' }; } }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch01.s3.intro' }, calculus, { t: 'note', kind: 'tip', k: 'ch01.s3.note1' },
      { t: 'q', id: 'ch01.q4', kind: 'mc', k: 'ch01.s3.q1', ok: 0 },
      { t: 'q', id: 'ch01.q5', kind: 'num', k: 'ch01.s3.q2', gen: (r) => { const A = r.pick([2, 3, 5]), w = r.pick([10, 20, 50, 100]); return { vars: { A, w }, ans: A * w, unit: '' }; } },
      { t: 'q', id: 'ch01.q6', kind: 'num', k: 'ch01.s3.q3', gen: (r) => { const s = r.int(2, 5), t = r.int(2, 4); return { vars: { s, t }, ans: s * t, unit: '' }; } }] },
  ],
};
