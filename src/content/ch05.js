// Chapter 5: Operational amplifiers. Text lives in locales/<code>/ch05.js.
import { part, sdc, tex, num, logspace, ser } from './kit.js';
import { inverting, noninverting, buffer, summing, R } from './circuits.js';

const rp = (k, l, v, lo = 1000, hi = 100000) => ({ k, l, min: lo, max: hi, log: true, v, u: 'Ω' });
const vp = (k, l, v) => ({ k, l, min: -5, max: 5, step: 0.5, v, u: 'V' });
const RS = [1000, 2200, 4700, 10000, 22000, 47000];
const pick = (r, a) => r.pick(a);

const ideal = {
  t: 'lab', cap: 'ch05.s1.lab1',
  params: [vp('Vin', 'v_{in}', 1), rp('Rin', 'R_{in}', 1000), rp('Rf', 'R_f', 5000)],
  build: (p) => inverting({ Vin: p.Vin, Rin: p.Rin, fb: R('Rf', p.Rf) }),
  show: { n: ['in', 'x', 'out'], i: ['Rin', 'Rf'] },
  out: (r, p) => ({ readouts: [{ l: 'v_x\\ (\\text{inverting input})', v: r.v.x, u: 'V' }, { l: 'v_{out}', v: r.v.out, u: 'V' }, { l: '-R_f/R_{in}', txt: num(-p.Rf / p.Rin) }, { l: 'i_{in}', v: r.i.Rin, u: 'A' }] }),
};

const cfg = (p) => {
  switch (p.kind) {
    case 'inv': return inverting({ Vin: p.V1, Rin: p.R1, fb: R('Rf', p.Rf) });
    case 'non': return noninverting({ Vin: p.V1, R1: p.R1, Rf: p.Rf });
    case 'buf': return buffer({ Vin: p.V1 });
    default: return summing({ V1: p.V1, V2: p.V2, R1: p.R1, R2: p.R1 * 2, Rf: p.Rf });
  }
};
const configs = {
  t: 'lab', cap: 'ch05.s2.lab1',
  params: [{ k: 'kind', type: 'select', l: '', v: 'inv', opts: [['inv', 'ch05.s2.opt.inv'], ['non', 'ch05.s2.opt.non'], ['buf', 'ch05.s2.opt.buf'], ['sum', 'ch05.s2.opt.sum']] },
    vp('V1', 'v_1', 1), vp('V2', 'v_2', 2), rp('R1', 'R_1', 1000), rp('Rf', 'R_f', 4000)],
  build: cfg,
  show: { n: ['out'] },
  out: (r, p) => {
    const g = { inv: -p.Rf / p.R1, non: 1 + p.Rf / p.R1, buf: 1 }[p.kind];
    const exp = p.kind === 'sum' ? -p.Rf * (p.V1 / p.R1 + p.V2 / (2 * p.R1)) : g * p.V1;
    return { readouts: [{ l: 'v_{out}', v: r.v.out, u: 'V' }, { l: 'v_{out}\\ (\\text{formula})', v: exp, u: 'V' }] };
  },
};

const real = {
  t: 'lab', cap: 'ch05.s3.lab1',
  params: [{ k: 'A', l: 'A', min: 10, max: 1e6, log: true, v: 1000, u: '' }, vp('Vin', 'v_{in}', 1), rp('R1', 'R_1', 1000), rp('Rf', 'R_f', 9000)],
  build: (p) => noninverting({ Vin: p.Vin, R1: p.R1, Rf: p.Rf, A: p.A }),
  show: { n: ['x', 'out'] },
  out: (r, p) => {
    const G = 1 + p.Rf / p.R1, A = logspace(10, 1e6, 100);
    return {
      readouts: [{ l: 'v_{out}', v: r.v.out, u: 'V' }, { l: 'v_{out}\\ (\\text{ideal})', v: G * p.Vin, u: 'V' }, { l: '\\text{error}', txt: num(100 * (1 - r.v.out / (G * p.Vin))) + ' %' }],
      plots: [{ xl: 'A', xu: '', yl: 'gain', yu: '', logx: true, h: 220, series: [ser('closed loop', A, A.map((a) => G / (1 + G / a)), 1), ser('ideal', A, A.map(() => G), 2, true)], marks: [{ x: p.A, label: 'A' }] }],
    };
  },
};

export default {
  id: 'ch05',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch05.s1.intro' }, ideal, { t: 'note', kind: 'key', k: 'ch05.s1.note1' },
      { t: 'q', id: 'ch05.q1', kind: 'num', k: 'ch05.s1.q1', gen: (r) => { const p = { Vin: pick(r, [0.5, 1, 1.5, 2]), Rin: pick(r, RS), Rf: pick(r, RS) }; const s = inverting({ Vin: p.Vin, Rin: p.Rin, fb: R('Rf', p.Rf) }); return { vars: {}, schem: s, ans: sdc(s).v.out, unit: 'V' }; } },
      { t: 'q', id: 'ch05.q2', kind: 'mc', k: 'ch05.s1.q2', ok: 2 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch05.s2.intro' }, configs,
      { t: 'q', id: 'ch05.q3', kind: 'num', k: 'ch05.s2.q1', gen: (r) => { const p = { Vin: pick(r, [0.5, 1, 2]), R1: pick(r, RS), Rf: pick(r, RS) }; const s = noninverting({ Vin: p.Vin, R1: p.R1, Rf: p.Rf }); return { vars: {}, schem: s, ans: sdc(s).v.out, unit: 'V' }; } },
      { t: 'q', id: 'ch05.q4', kind: 'num', k: 'ch05.s2.q2', gen: (r) => { const p = { V1: pick(r, [1, 2]), V2: pick(r, [0.5, 1, 3]), R1: pick(r, [1000, 2000]), R2: pick(r, [2000, 4000]), Rf: pick(r, [4000, 8000, 10000]) }; const s = summing(p); return { vars: {}, schem: s, ans: sdc(s).v.out, unit: 'V' }; } },
      { t: 'q', id: 'ch05.q5', kind: 'mc', k: 'ch05.s2.q3', ok: 1 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch05.s3.intro' }, real,
      { t: 'q', id: 'ch05.q6', kind: 'num', k: 'ch05.s3.q1', gen: (r) => { const G = pick(r, [2, 5, 10, 20]), A = pick(r, [1000, 10000, 100000]); return { vars: { G: tex(G, ''), A: tex(A, '') }, ans: G / (1 + G / A), unit: '' }; } }] },
  ],
};
