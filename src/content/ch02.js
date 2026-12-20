// Chapter 2: DC circuits. Text lives in locales/<code>/ch02.js.
import { part, ladder, chain, sdc, dc, tex, num, logspace, lin, ser, RV } from './kit.js';
import { delta, wye } from './circuits.js';

const Rp = (id, v) => part('R', id, v);
const z = (x) => (Math.abs(x) < 1e-9 ? 0 : x);

const kcl = (p) => ladder(part('V', 'V1', p.V), [['s', Rp('R1', p.R1)], ['p', Rp('R2', p.R2)], ['p', Rp('R3', p.R3)]], { last: null, step: 7 });
const divider = (I, R1, R2) => ladder(part('I', 'Is', I, { up: true }), [['p', Rp('R1', R1)], ['p', Rp('R2', R2)]], { last: null, step: 6 });

const ohm = {
  t: 'lab', cap: 'ch02.s1.lab1',
  params: [{ k: 'V', l: 'V_s', min: 1, max: 24, step: 1, v: 12, u: 'V' }, { k: 'R', l: 'R', min: 100, max: 10000, log: true, v: 1000, u: 'Ω' }],
  build: (p) => chain(part('V', 'V1', p.V), [], Rp('R1', p.R)),
  show: { n: ['in'], i: ['R1'], v: ['R1'] },
  out: (r, p) => ({ readouts: [{ l: 'I', v: r.i.R1, u: 'A' }, { l: 'P_R', v: r.p.R1, u: 'W' }, { l: 'P_{source}', v: -r.p.V1, u: 'W' }] }),
};

const vi = {
  t: 'lab', cap: 'ch02.s2.lab1',
  params: [{ k: 'R', l: 'R', min: 100, max: 10000, log: true, v: 1000, u: 'Ω' }],
  out: (_, p) => {
    const i = lin(0, 0.01, 50);
    return {
      readouts: [{ l: 'R', v: p.R, u: 'Ω' }, { l: 'G=1/R', v: 1 / p.R, u: 'S' }],
      plots: [{ xl: 'i', xu: 'A', yl: 'v', yu: 'V', h: 230, series: [ser('v = R·i', i, i.map((x) => p.R * x), 1)] }],
    };
  },
};

const kirchhoff = {
  t: 'lab', cap: 'ch02.s3.lab1',
  params: [{ k: 'V', l: 'V_s', min: 3, max: 24, step: 1, v: 12, u: 'V' }, { k: 'R1', l: 'R_1', min: 100, max: 10000, log: true, v: 1000, u: 'Ω' },
    { k: 'R2', l: 'R_2', min: 100, max: 10000, log: true, v: 2000, u: 'Ω' }, { k: 'R3', l: 'R_3', min: 100, max: 10000, log: true, v: 3000, u: 'Ω' }],
  build: kcl,
  show: { n: ['in', 'A'], i: ['R1', 'R2', 'R3'] },
  out: (r, p) => ({ readouts: [{ l: 'I_1-I_2-I_3', v: z(r.i.R1 - r.i.R2 - r.i.R3), u: 'A' }, { l: 'V_s-V_{R1}-V_A', v: z(p.V - r.vd.R1 - r.v.A), u: 'V' }] }),
};

const combos = {
  t: 'lab', cap: 'ch02.s4.lab1',
  params: ['1', '2', '3'].map((n, i) => ({ k: 'R' + n, l: `R_${n}`, min: 100, max: 10000, log: true, v: [1000, 2000, 3000][i], u: 'Ω' })),
  out: (_, p) => ({
    readouts: [
      { l: 'R_1+R_2+R_3', v: p.R1 + p.R2 + p.R3, u: 'Ω' },
      { l: 'R_1\\parallel R_2\\parallel R_3', v: 1 / (1 / p.R1 + 1 / p.R2 + 1 / p.R3), u: 'Ω' },
      { l: 'R_1+(R_2\\parallel R_3)', v: p.R1 + (p.R2 * p.R3) / (p.R2 + p.R3), u: 'Ω' },
    ],
  }),
};

// resistance between two terminals of a network, the third terminal left floating
const termR = (build, hot, cold) => {
  const n = { a: 'a', b: 'b', c: 'c' };
  n[cold] = '0';
  const r = dc({ elements: [{ id: 'Vt', type: 'V', n: [n[hot], '0'], dc: 1 }, ...build(n)] });
  return 1 / Math.abs(r.i.Vt);
};
const rr = (id, a, b, value) => ({ id, type: 'R', n: [a, b], value });
const wyeOf = (p) => { const s = p.Rab + p.Rbc + p.Rca; return { Ra: (p.Rab * p.Rca) / s, Rb: (p.Rab * p.Rbc) / s, Rc: (p.Rbc * p.Rca) / s }; };

const starDelta = {
  t: 'lab', cap: 'ch02.s4.lab2',
  params: [
    { k: 'view', type: 'select', l: '', v: 'delta', opts: [['delta', 'ch02.s4.opt.delta'], ['wye', 'ch02.s4.opt.wye']] },
    { k: 'Rab', l: 'R_{ab}', min: 10, max: 1000, log: true, v: 120, u: 'Ω' }, { k: 'Rbc', l: 'R_{bc}', min: 10, max: 1000, log: true, v: 60, u: 'Ω' }, { k: 'Rca', l: 'R_{ca}', min: 10, max: 1000, log: true, v: 180, u: 'Ω' },
  ],
  build: (p) => (p.view === 'delta' ? delta(p) : wye(wyeOf(p))),
  out: (_, p) => {
    const y = wyeOf(p);
    const D = (n) => [rr('Rab', n.a, n.b, p.Rab), rr('Rbc', n.b, n.c, p.Rbc), rr('Rca', n.c, n.a, p.Rca)];
    const Y = (n) => [rr('Ra', n.a, 'o', y.Ra), rr('Rb', n.b, 'o', y.Rb), rr('Rc', n.c, 'o', y.Rc)];
    const pairs = [['a', 'b'], ['b', 'c'], ['c', 'a']];
    return {
      readouts: [
        { l: 'R_a', v: y.Ra, u: 'Ω' }, { l: 'R_b', v: y.Rb, u: 'Ω' }, { l: 'R_c', v: y.Rc, u: 'Ω' },
        ...pairs.flatMap(([h, c]) => [{ l: `R_{${h}${c}}^{\\Delta}`, v: termR(D, h, c), u: 'Ω' }, { l: `R_{${h}${c}}^{Y}`, v: termR(Y, h, c), u: 'Ω' }]),
      ],
    };
  },
};

const pick = (r, a) => r.pick(a);
const RS = [220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700];

export default {
  id: 'ch02',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch02.s1.intro' }, { t: 'note', kind: 'key', k: 'ch02.s1.note1' }, ohm,
      { t: 'q', id: 'ch02.q1', kind: 'num', k: 'ch02.s1.q1', gen: (r) => { const Q = pick(r, [2, 6, 12, 30]) * 1e-3, t = pick(r, [2, 3, 4, 5]) * 1e-3; return { vars: { Q: tex(Q, 'C'), t: tex(t, 's') }, ans: Q / t, unit: 'A' }; } },
      { t: 'q', id: 'ch02.q2', kind: 'num', k: 'ch02.s1.q2', gen: (r) => { const V = pick(r, [5, 9, 12, 24]), R = pick(r, RV); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω'), P: '' }, ans: (V * V) / R, unit: 'W' }; } },
      { t: 'q', id: 'ch02.q3', kind: 'mc', k: 'ch02.s1.q3', ok: 1 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch02.s2.intro' }, vi,
      { t: 'q', id: 'ch02.q4', kind: 'mc', k: 'ch02.s2.q1', ok: 1, schem: kcl({ V: 12, R1: 1000, R2: 2000, R3: 3000 }) },
      { t: 'q', id: 'ch02.q5', kind: 'num', k: 'ch02.s2.q2', gen: (r) => { const V = pick(r, [6, 9, 12]), R = pick(r, RS), I = V / R; return { vars: { V: tex(V, 'V'), I: tex(I, 'A') }, ans: R, unit: 'Ω' }; } }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch02.s3.intro' }, kirchhoff, { t: 'note', kind: 'tip', k: 'ch02.s3.note1' },
      { t: 'q', id: 'ch02.q6', kind: 'num', k: 'ch02.s3.q1', gen: (r) => { const p = { V: pick(r, [6, 9, 12, 24]), R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; return { vars: {}, schem: kcl(p), ans: sdc(kcl(p)).i.R3, unit: 'A' }; } },
      { t: 'q', id: 'ch02.q7', kind: 'num', k: 'ch02.s3.q2', gen: (r) => { const I = pick(r, [6, 9, 12, 18]) * 1e-3, R1 = pick(r, RS), R2 = pick(r, RS); return { vars: {}, schem: divider(I, R1, R2), ans: sdc(divider(I, R1, R2)).i.R2, unit: 'A' }; } }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch02.s4.intro' }, combos, starDelta, { t: 'note', kind: 'key', k: 'ch02.s4.note1' },
      { t: 'q', id: 'ch02.q8', kind: 'num', k: 'ch02.s4.q1', gen: (r) => { const p = { V: 12, R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; const s = chain(part('V', 'V1', 12), [Rp('R1', p.R1)], null, { close: false }); void s;
        const sch = ladder(part('V', 'V1', 12), [['s', Rp('R1', p.R1)], ['p', Rp('R2', p.R2)], ['p', Rp('R3', p.R3)]], { last: null, step: 7 });
        return { vars: {}, schem: sch, ans: p.R1 + (p.R2 * p.R3) / (p.R2 + p.R3), unit: 'Ω' }; } },
      { t: 'q', id: 'ch02.q9', kind: 'num', k: 'ch02.s4.q2', gen: (r) => { const p = { Rab: pick(r, [30, 60, 90, 120]), Rbc: pick(r, [30, 60, 90, 120]), Rca: pick(r, [30, 60, 90, 120]) }; return { vars: {}, schem: delta(p), ans: wyeOf(p).Ra, unit: 'Ω' }; } }] },
  ],
};
