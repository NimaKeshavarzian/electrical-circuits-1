// Chapter 3: Circuit analysis methods (nodal, mesh, SPICE). Text lives in locales/<code>/ch03.js.
import { P, GND, sdc, num, fmt, RV } from './kit.js';
import { twoMesh, nodal2 } from './circuits.js';

const raw = String.raw;
const RS = [220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700];
const rp = (k, l, v) => ({ k, l, min: 220, max: 10000, log: true, v, u: 'Ω' });
const ip = (k, l, v) => ({ k, l, min: 0.5e-3, max: 10e-3, step: 0.5e-3, v, u: 'A' });

const nodal = {
  t: 'lab', cap: 'ch03.s1.lab1',
  params: [ip('I1', 'I_1', 2e-3), ip('I2', 'I_2', 1e-3), rp('R1', 'R_1', 1000), rp('R2', 'R_2', 2200), rp('R3', 'R_3', 1000)],
  build: nodal2,
  show: { n: ['1', '2'], i: ['R2'] },
  out: (r, p) => {
    const g11 = 1 / p.R1 + 1 / p.R2, g12 = 1 / p.R2, g22 = 1 / p.R2 + 1 / p.R3, m = (x) => num(x * 1e3);
    return {
      text: raw`KCL at the two nodes, written as $\mathbf{G}\mathbf{v}=\mathbf{i}$ (conductances in mS, currents in mA):
$$\begin{bmatrix} ${m(g11)} & -${m(g12)} \\ -${m(g12)} & ${m(g22)} \end{bmatrix}\begin{bmatrix} v_1 \\ v_2 \end{bmatrix}=\begin{bmatrix} ${m(p.I1)} \\ ${m(p.I2)} \end{bmatrix}$$`,
      readouts: [{ l: 'v_1', v: r.v['1'], u: 'V' }, { l: 'v_2', v: r.v['2'], u: 'V' }],
    };
  },
};

const mesh = {
  t: 'lab', cap: 'ch03.s2.lab1',
  params: [{ k: 'V1', l: 'V_1', min: -12, max: 12, step: 1, v: 10, u: 'V' }, { k: 'V2', l: 'V_2', min: -12, max: 12, step: 1, v: 4, u: 'V' }, rp('R1', 'R_1', 2000), rp('R2', 'R_2', 4000), rp('R3', 'R_3', 6000)],
  build: twoMesh,
  show: { n: ['A'], i: ['R1', 'R2', 'R3'] },
  out: (r, p) => {
    const a = p.R1 + p.R2, b = -p.R2, d = p.R2 + p.R3, e = p.V1, f = -p.V2, det = a * d - b * b;
    const i1 = (e * d - b * f) / det, i2 = (a * f - b * e) / det, k = (x) => num(x / 1e3);
    return {
      text: raw`KVL around both meshes (clockwise currents), with $R$ in kΩ and $i$ in mA:
$$\begin{bmatrix} ${k(a)} & -${k(p.R2)} \\ -${k(p.R2)} & ${k(d)} \end{bmatrix}\begin{bmatrix} i_1 \\ i_2 \end{bmatrix}=\begin{bmatrix} ${num(p.V1)} \\ ${num(-p.V2)} \end{bmatrix}$$`,
      readouts: [{ l: 'i_1', v: i1, u: 'A' }, { l: 'i_2', v: i2, u: 'A' }, { l: 'i_1-i_2', v: i1 - i2, u: 'A' }, { l: 'I_{R_2}\\ (\\text{solver})', v: r.i.R2, u: 'A' }],
    };
  },
};

const spice = {
  t: 'lab', cap: 'ch03.s3.lab1', spice: true,
  params: [{ k: 'V1', l: 'V_1', min: 1, max: 12, step: 1, v: 10, u: 'V' }, { k: 'V2', l: 'V_2', min: 1, max: 12, step: 1, v: 4, u: 'V' }],
  build: (p) => twoMesh(p),
  show: { n: ['A'] },
  out: (r) => ({ readouts: [{ l: 'v_A', v: r.v.A, u: 'V' }] }),
};

const divider = {
  t: 'build', id: 'ch03.b1', k: 'ch03.s3.b1',
  start: { parts: [{ type: 'V', id: 'V1', a: [3, 2], b: [3, 9], value: 12, lock: true }, { type: 'GND', id: 'G1', a: [3, 9], lock: true }], wires: [], nets: {} },
  tools: ['select', 'wire', 'R', 'GND'],
  check: (r, ckt) => {
    const rs = ckt.elements.filter((e) => e.type === 'R');
    if (rs.length < 2 || Math.abs(r.i.V1) < 1e-9) return { ok: false, msg: 'ch03.s3.b1.m1' };
    if (rs.some((e) => Math.abs(Math.abs(r.vd[e.id]) - 4) <= 0.12)) return { ok: true, msg: 'ch03.s3.b1.ok' };
    return { ok: false, msg: 'ch03.s3.b1.m2', vars: { v: fmt(Math.max(...rs.map((e) => Math.abs(r.vd[e.id]))), 'V') } };
  },
};

const pick = (r, a) => r.pick(a);

export default {
  id: 'ch03',
  sections: [
    { id: 's1', blocks: [{ t: 'text', k: 'ch03.s1.intro' }, nodal, { t: 'note', kind: 'tip', k: 'ch03.s1.note1' },
      { t: 'q', id: 'ch03.q1', kind: 'num', k: 'ch03.s1.q1', gen: (r) => { const p = { I1: pick(r, [1, 2, 3, 4]) * 1e-3, I2: pick(r, [1, 2, 3]) * 1e-3, R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; const s = nodal2(p); return { vars: {}, schem: s, ans: sdc(s).v['1'], unit: 'V' }; } },
      { t: 'q', id: 'ch03.q2', kind: 'num', k: 'ch03.s1.q2', gen: (r) => { const p = { V1: pick(r, [6, 9, 12]), V2: pick(r, [3, 6]), R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; const s = twoMesh(p); return { vars: {}, schem: s, ans: sdc(s).v.A, unit: 'V' }; } },
      { t: 'q', id: 'ch03.q3', kind: 'mc', k: 'ch03.s1.q3', ok: 0 }] },
    { id: 's2', blocks: [{ t: 'text', k: 'ch03.s2.intro' }, mesh,
      { t: 'q', id: 'ch03.q4', kind: 'num', k: 'ch03.s2.q1', gen: (r) => { const p = { V1: pick(r, [6, 9, 12]), V2: pick(r, [3, 6]), R1: pick(r, RS), R2: pick(r, RS), R3: pick(r, RS) }; const s = twoMesh(p); return { vars: {}, schem: s, ans: sdc(s).i.R3, unit: 'A' }; } },
      { t: 'q', id: 'ch03.q5', kind: 'mc', k: 'ch03.s2.q2', ok: 1 }] },
    { id: 's3', blocks: [{ t: 'text', k: 'ch03.s3.intro' }, spice, divider, { t: 'sandbox', k: 'ch03.s3.sandbox' }] },
  ],
};
