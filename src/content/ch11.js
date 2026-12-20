// Chapter 11: Magnetic coupling and transformers. Text lives in locales/<code>/ch11.js.
import { part, ladder, sac, tex, num, ser, logspace, cx, cadd, cdiv, cmul, cabs, cphase } from './kit.js';
import { coupled } from './circuits.js';

const pick = (r, a) => r.pick(a);
const Lp = (k, l, v) => ({ k, l, min: 1e-3, max: 1, log: true, v, u: 'H' });

// ---- 1. mutual inductance ----
const mutLab = {
  t: 'lab', cap: 'ch11.s1.lab1',
  params: [{ k: 'Vs', l: 'V_s', min: 1, max: 20, step: 1, v: 10, u: 'V' }, Lp('L1', 'L_1', 0.1), Lp('L2', 'L_2', 0.1), { k: 'k', l: 'k', min: 0, max: 0.99, step: 0.01, v: 0.8, u: '' }, { k: 'RL', l: 'R_L', min: 10, max: 10000, log: true, v: 100, u: 'Ω' }, { k: 'f', l: 'f', min: 10, max: 2000, log: true, v: 100, u: 'Hz' }],
  sim: { type: 'ac', f: (p) => p.f },
  build: (p) => coupled({ Vs: p.Vs, Rs: 10, L1: p.L1, L2: p.L2, k: p.k, RL: p.RL }),
  show: { n: ['p', 's'], i: ['Rs', 'RL'] },
  out: (r, p) => {
    const w = 2 * Math.PI * p.f, M = p.k * Math.sqrt(p.L1 * p.L2), Zr = cdiv(cx((w * M) ** 2, 0), cx(p.RL, w * p.L2)), Zin = cadd(cx(0, w * p.L1), Zr);
    return { readouts: [{ l: 'M=k\\sqrt{L_1L_2}', v: M, u: 'H' }, { l: '\\omega M', v: w * M, u: 'Ω' }, { l: 'Z_{refl}=\\dfrac{(\\omega M)^2}{R_L+j\\omega L_2}', c: Zr, u: 'Ω' }, { l: 'Z_{in}=j\\omega L_1+Z_{refl}', c: Zin, u: 'Ω' }, { l: 'I_1', c: r.i.Rs, u: 'A' }, { l: 'V_2', c: r.v.s, u: 'V' }] };
  },
};

// ---- 2. ideal transformer ----
const idLab = {
  t: 'lab', cap: 'ch11.s2.lab1',
  params: [{ k: 'Vs', l: 'V_s', min: 1, max: 20, step: 1, v: 10, u: 'V' }, { k: 'n', l: 'n=N_2/N_1', min: 0.1, max: 10, log: true, v: 0.5, u: '' }, { k: 'Rs', l: 'R_s', min: 1, max: 1000, log: true, v: 50, u: 'Ω' }, { k: 'RL', l: 'R_L', min: 1, max: 1000, log: true, v: 20, u: 'Ω' }],
  sim: { type: 'ac', f: () => 1000 },
  build: (p) => coupled({ Vs: p.Vs, Rs: p.Rs, RL: p.RL, ideal: true, ratio: p.n }),
  show: { n: ['p', 's'], i: ['Rs', 'RL'] },
  out: (r, p) => {
    const Zin = p.RL / (p.n * p.n);
    return { readouts: [{ l: 'V_2/V_1', txt: num(cabs(r.v.s) / cabs(r.v.p)) }, { l: 'I_2/I_1', txt: num(cabs(r.i.RL) / cabs(r.i.Rs)) }, { l: 'Z_{in}=R_L/n^2', v: Zin, u: 'Ω' }, { l: 'P_{in}', v: 0.5 * cabs(r.v.p) * cabs(r.i.Rs), u: 'W' }, { l: 'P_L', v: 0.5 * cabs(r.i.RL) ** 2 * p.RL, u: 'W' }] };
  },
};

// ---- 3. T equivalent ----
const tCkt = (p) => {
  const M = p.k * Math.sqrt(p.L1 * p.L2);
  return ladder(part('VAC', 'Vs', p.Vs), [['s', part('R', 'Rs', 10)], ['s', part('L', 'La', p.L1 - M)], ['p', part('L', 'Lc', M)], ['s', part('L', 'Lb', p.L2 - M)], ['p', part('R', 'RL', p.RL)]], { step: 5 });
};
const tLab = {
  t: 'lab', cap: 'ch11.s3.lab1',
  params: [{ k: 'view', type: 'select', l: '', v: 'coupled', opts: [['coupled', 'ch11.s3.opt.coupled'], ['T', 'ch11.s3.opt.T']] }, { k: 'Vs', l: 'V_s', min: 1, max: 20, step: 1, v: 10, u: 'V' }, Lp('L1', 'L_1', 0.1), Lp('L2', 'L_2', 0.1), { k: 'k', l: 'k', min: 0.1, max: 0.95, step: 0.05, v: 0.6, u: '' }, { k: 'RL', l: 'R_L', min: 10, max: 1000, log: true, v: 100, u: 'Ω' }, { k: 'f', l: 'f', min: 10, max: 2000, log: true, v: 100, u: 'Hz' }],
  sim: { type: 'ac', f: (p) => p.f },
  build: (p) => (p.view === 'T' ? tCkt(p) : coupled({ Vs: p.Vs, Rs: 10, L1: p.L1, L2: p.L2, k: p.k, RL: p.RL })),
  show: { i: ['Rs', 'RL'] },
  out: (r, p) => {
    const M = p.k * Math.sqrt(p.L1 * p.L2), a = sac(coupled({ Vs: p.Vs, Rs: 10, L1: p.L1, L2: p.L2, k: p.k, RL: p.RL }), p.f).i.RL, b = sac(tCkt(p), p.f).i.RL;
    return { readouts: [{ l: 'L_a=L_1-M', v: p.L1 - M, u: 'H' }, { l: 'L_b=L_2-M', v: p.L2 - M, u: 'H' }, { l: 'L_c=M', v: M, u: 'H' }, { l: 'I_L\\ (\\text{coupled})', c: a, u: 'A' }, { l: 'I_L\\ (\\text{T})', c: b, u: 'A' }] };
  },
};

export default {
  id: 'ch11',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch11.s1.intro' }, mutLab, { t: 'note', kind: 'key', k: 'ch11.s1.note1' },
      { t: 'q', id: 'ch11.q1', kind: 'num', k: 'ch11.s1.q1', gen: (r) => { const L1 = pick(r, [0.1, 0.2, 0.5]), L2 = pick(r, [0.05, 0.2, 0.8]), k = pick(r, [0.5, 0.8, 0.9]); return { vars: { L1: tex(L1, 'H'), L2: tex(L2, 'H'), k: String(k) }, ans: k * Math.sqrt(L1 * L2), unit: 'H' }; } },
      { t: 'q', id: 'ch11.q2', kind: 'num', k: 'ch11.s1.q2', gen: (r) => { const M = pick(r, [10e-3, 20e-3, 50e-3]), L1 = pick(r, [0.1, 0.2]), L2 = pick(r, [0.1, 0.4]); return { vars: { M: tex(M, 'H'), L1: tex(L1, 'H'), L2: tex(L2, 'H') }, ans: M / Math.sqrt(L1 * L2), unit: '' }; } },
      { t: 'q', id: 'ch11.q3', kind: 'num', k: 'ch11.s1.q3', gen: (r) => { const M = pick(r, [10e-3, 20e-3, 50e-3]), I = pick(r, [0.1, 0.5, 1]), f = pick(r, [50, 100, 1000]); return { vars: { M: tex(M, 'H'), I: tex(I, 'A'), f: tex(f, 'Hz') }, ans: 2 * Math.PI * f * M * I, unit: 'V' }; } }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch11.s2.intro' }, idLab,
      { t: 'q', id: 'ch11.q4', kind: 'num', k: 'ch11.s2.q1', gen: (r) => { const V = pick(r, [120, 230]), n = pick(r, [0.1, 0.2, 0.5, 2, 5]); return { vars: { V: tex(V, 'V'), n: String(n) }, ans: V * n, unit: 'V' }; } },
      { t: 'q', id: 'ch11.q5', kind: 'num', k: 'ch11.s2.q2', gen: (r) => { const R = pick(r, [8, 16, 50]), n = pick(r, [0.1, 0.2, 0.5, 2, 5]); return { vars: { R: tex(R, 'Ω'), n: String(n) }, ans: R / (n * n), unit: 'Ω' }; } },
      { t: 'q', id: 'ch11.q6', kind: 'num', k: 'ch11.s2.q3', gen: (r) => { const Rs = pick(r, [800, 1000, 5000]), RL = pick(r, [8, 50, 200]); return { vars: { Rs: tex(Rs, 'Ω'), RL: tex(RL, 'Ω') }, ans: Math.sqrt(RL / Rs), unit: '' }; } },
      { t: 'q', id: 'ch11.q7', kind: 'mc', k: 'ch11.s2.q4', ok: 3 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch11.s3.intro' }, tLab,
      { t: 'q', id: 'ch11.q8', kind: 'num', k: 'ch11.s3.q1', gen: (r) => { const L1 = pick(r, [0.2, 0.5]), M = pick(r, [0.05, 0.1]); return { vars: { L1: tex(L1, 'H'), M: tex(M, 'H') }, ans: L1 - M, unit: 'H' }; } }] },
  ],
};
