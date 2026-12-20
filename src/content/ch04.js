// Chapter 4: Circuit theorems. Text lives in locales/<code>/ch04.js.
import { part, ladder, chain, sdc, tex, num, logspace, ser, RV } from './kit.js';
import { twoMesh } from './circuits.js';

const rp = (k, l, v, lo = 100, hi = 10000) => ({ k, l, min: lo, max: hi, log: true, v, u: 'Ω' });
const Rr = (id, v, x) => part('R', id, v, x);
const RS = [220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700];
const pick = (r, a) => r.pick(a);

const superposition = {
  t: 'lab', cap: 'ch04.s1.lab1',
  params: [
    { k: 'V1', l: 'V_1', min: -12, max: 12, step: 1, v: 12, u: 'V' }, { k: 'V2', l: 'V_2', min: -12, max: 12, step: 1, v: 6, u: 'V' },
    { k: 'on1', type: 'check', l: 'V_1\\ \\text{on}', v: true }, { k: 'on2', type: 'check', l: 'V_2\\ \\text{on}', v: true },
  ],
  build: (p) => twoMesh({ V1: p.on1 ? p.V1 : 0, V2: p.on2 ? p.V2 : 0 }),
  show: { n: ['A'], i: ['R2'] },
  out: (r, p) => {
    const a = sdc(twoMesh({ V1: p.V1, V2: 0 })).i.R2, b = sdc(twoMesh({ V1: 0, V2: p.V2 })).i.R2, all = sdc(twoMesh({ V1: p.V1, V2: p.V2 })).i.R2;
    return { readouts: [{ l: "I_{R_2}'\\ (V_1\\text{ alone})", v: a, u: 'A' }, { l: "I_{R_2}''\\ (V_2\\text{ alone})", v: b, u: 'A' }, { l: "I'+I''", v: a + b, u: 'A' }, { l: 'I_{R_2}\\ (\\text{both})', v: all, u: 'A' }] };
  },
};

const srcView = (p, view) => {
  if (view === 'V') return chain(part('V', 'Vs', p.Vs), [Rr('Rs', p.Rs)], Rr('RL', p.RL));
  return ladder(part('I', 'Is', p.Vs / p.Rs, { up: true }), [['p', Rr('Rs', p.Rs)], ['p', Rr('RL', p.RL)]], { step: 6 });
};
const sourceTx = {
  t: 'lab', cap: 'ch04.s2.lab1',
  params: [{ k: 'view', type: 'select', l: '', v: 'V', opts: [['V', 'ch04.s2.opt.V'], ['I', 'ch04.s2.opt.I']] }, { k: 'Vs', l: 'V_s', min: 1, max: 24, step: 1, v: 12, u: 'V' }, rp('Rs', 'R_s', 1000), rp('RL', 'R_L', 2000)],
  build: (p) => srcView(p, p.view),
  show: { n: ['out'], i: ['RL'] },
  out: (r, p) => {
    const o = sdc(srcView(p, p.view === 'V' ? 'I' : 'V'));
    return { readouts: [{ l: 'I_s=V_s/R_s', v: p.Vs / p.Rs, u: 'A' }, { l: 'I_L\\ (\\text{this form})', v: r.i.RL, u: 'A' }, { l: 'I_L\\ (\\text{other form})', v: o.i.RL, u: 'A' }, { l: 'V_L', v: r.vd.RL, u: 'V' }] };
  },
};

const thev = (p) => ({ Vth: (p.V * p.R2) / (p.R1 + p.R2), Rth: p.R3 + (p.R1 * p.R2) / (p.R1 + p.R2) });
const original = (p, hideRL) => ladder(part('V', 'Vs', p.V), [['s', Rr('R1', p.R1)], ['p', Rr('R2', p.R2)], ['s', Rr('R3', p.R3)], ['p', Rr('RL', p.RL, { hide: hideRL })]], { step: 5 });
const equivalent = (p, view) => {
  const { Vth, Rth } = thev(p);
  return view === 'nort' ? ladder(part('I', 'IN', Vth / Rth, { up: true }), [['p', Rr('Rth', Rth)], ['p', Rr('RL', p.RL)]], { step: 6 }) : chain(part('V', 'Vth', Vth), [Rr('Rth', Rth)], Rr('RL', p.RL));
};
const thevenin = {
  t: 'lab', cap: 'ch04.s3.lab1',
  params: [{ k: 'view', type: 'select', l: '', v: 'orig', opts: [['orig', 'ch04.s3.opt.orig'], ['thev', 'ch04.s3.opt.thev'], ['nort', 'ch04.s3.opt.nort']] },
    { k: 'V', l: 'V_s', min: 3, max: 24, step: 1, v: 12, u: 'V' }, rp('R1', 'R_1', 2000), rp('R2', 'R_2', 3000), rp('R3', 'R_3', 1000), rp('RL', 'R_L', 2000)],
  build: (p) => (p.view === 'orig' ? original(p) : equivalent(p, p.view)),
  show: { n: ['out'], i: ['RL'] },
  out: (r, p) => {
    const { Vth, Rth } = thev(p), orig = sdc(original(p)).i.RL;
    return { readouts: [{ l: 'V_{th}', v: Vth, u: 'V' }, { l: 'R_{th}', v: Rth, u: 'Ω' }, { l: 'I_N=V_{th}/R_{th}', v: Vth / Rth, u: 'A' }, { l: 'I_L\\ (\\text{shown})', v: r.i.RL, u: 'A' }, { l: 'I_L\\ (\\text{original})', v: orig, u: 'A' }] };
  },
};

const maxPower = {
  t: 'lab', cap: 'ch04.s4.lab1',
  params: [{ k: 'V', l: 'V_{th}', min: 1, max: 24, step: 1, v: 12, u: 'V' }, rp('Rth', 'R_{th}', 100, 10, 1000), rp('RL', 'R_L', 100, 1, 10000)],
  build: (p) => chain(part('V', 'Vth', p.V), [Rr('Rth', p.Rth)], Rr('RL', p.RL)),
  show: { n: ['out'], i: ['RL'] },
  out: (r, p) => {
    const x = logspace(p.Rth / 100, p.Rth * 100, 200);
    return {
      readouts: [{ l: 'P_L', v: r.p.RL, u: 'W' }, { l: 'P_{max}=V_{th}^2/4R_{th}', v: (p.V * p.V) / (4 * p.Rth), u: 'W' }, { l: '\\eta', txt: num((100 * p.RL) / (p.RL + p.Rth)) + ' %' }],
      plots: [{ xl: 'R_L', xu: 'Ω', yl: 'P_L', yu: 'W', logx: true, h: 230, series: [ser('P_L', x, x.map((R) => (p.V * p.V * R) / ((p.Rth + R) ** 2)), 1)], marks: [{ x: p.Rth, label: 'R_th' }, { x: Math.min(Math.max(p.RL, p.Rth / 100), p.Rth * 100), label: 'R_L' }] }],
    };
  },
};

const rnd = (r) => ({ V: pick(r, [6, 9, 12, 15, 24]), R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS), RL: pick(r, RS) });

export default {
  id: 'ch04',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch04.s1.intro' }, superposition,
      { t: 'q', id: 'ch04.q1', kind: 'num', k: 'ch04.s1.q1', gen: (r) => { const p = { V1: pick(r, [6, 12]), V2: pick(r, [6, 9, 12]), R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; const s = twoMesh(p); return { vars: {}, schem: s, ans: sdc(s).i.R2, unit: 'A' }; } },
      { t: 'q', id: 'ch04.q2', kind: 'mc', k: 'ch04.s1.q2', ok: 0 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch04.s2.intro' }, sourceTx,
      { t: 'q', id: 'ch04.q3', kind: 'num', k: 'ch04.s2.q1', gen: (r) => { const V = pick(r, [6, 9, 12, 24]), R = pick(r, RS); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω') }, ans: V / R, unit: 'A' }; } },
      { t: 'q', id: 'ch04.q4', kind: 'num', k: 'ch04.s2.q2', gen: (r) => { const V = pick(r, [6, 9, 12, 24]), Rs = pick(r, RS), RL = pick(r, RS); return { vars: { V: tex(V, 'V'), Rs: tex(Rs, 'Ω'), RL: tex(RL, 'Ω') }, ans: V / (Rs + RL), unit: 'A' }; } }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch04.s3.intro' }, thevenin, { t: 'note', kind: 'key', k: 'ch04.s3.note1' },
      { t: 'q', id: 'ch04.q5', kind: 'num', k: 'ch04.s3.q1', gen: (r) => { const p = rnd(r); return { vars: {}, schem: original(p, true), ans: thev(p).Rth, unit: 'Ω' }; } },
      { t: 'q', id: 'ch04.q6', kind: 'num', k: 'ch04.s3.q2', gen: (r) => { const p = rnd(r); return { vars: {}, schem: original(p, true), ans: thev(p).Vth, unit: 'V' }; } },
      { t: 'q', id: 'ch04.q7', kind: 'num', k: 'ch04.s3.q3', gen: (r) => { const p = rnd(r); const s = original(p); return { vars: {}, schem: s, ans: sdc(s).i.RL, unit: 'A' }; } }] },
    { id: 's4', blocks: [{ t: 'text', k: 'ch04.s4.intro' }, maxPower,
      { t: 'q', id: 'ch04.q8', kind: 'num', k: 'ch04.s4.q1', gen: (r) => { const V = pick(r, [6, 9, 12, 24]), R = pick(r, RS); return { vars: { V: tex(V, 'V'), R: tex(R, 'Ω') }, ans: (V * V) / (4 * R), unit: 'W' }; } },
      { t: 'q', id: 'ch04.q9', kind: 'mc', k: 'ch04.s4.q2', ok: 1 }] },
  ],
};
