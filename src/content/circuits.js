// Named circuits used by several lessons. Each returns a schematic (see lib/schem.js); values come from `o`.
import { P, part, S, W, GND, OA, XF, ladder, chain } from './kit.js';

const R = (id, v, x) => part('R', id, v, x);

/** Two-mesh network: V1 - R1 - (R2 to ground) - R3 - V2. Nodes: A (centre). Mesh currents flow clockwise. */
export function twoMesh({ V1 = 10, V2 = 4, R1 = 2000, R2 = 4000, R3 = 6000 } = {}) {
  return S(
    [P('V', 'V1', [0, 0], [0, 6], V1), P('R', 'R1', [0, 0], [8, 0], R1), P('R', 'R2', [8, 0], [8, 6], R2), P('R', 'R3', [8, 0], [16, 0], R3), P('V', 'V2', [16, 0], [16, 6], V2), GND([8, 6])],
    [W([0, 6], [16, 6])],
    { A: [8, 0] },
  );
}

/** Two-node current-source network for nodal analysis. Nodes 1 and 2. */
export function nodal2({ I1 = 2e-3, I2 = 1e-3, R1 = 1000, R2 = 2000, R3 = 1000 } = {}) {
  return S(
    [P('I', 'I1', [0, 6], [0, 0], I1), P('R', 'R1', [4, 0], [4, 6], R1), P('R', 'R2', [4, 0], [10, 0], R2), P('R', 'R3', [10, 0], [10, 6], R3), P('I', 'I2', [16, 6], [16, 0], I2), GND([8, 6])],
    [W([0, 0], [4, 0]), W([10, 0], [16, 0]), W([0, 6], [16, 6])],
    { 1: [4, 0], 2: [10, 0] },
  );
}

/** Resistor network between terminals a, b, c, drawn as a delta (Rab, Rbc, Rca) */
export function delta({ Rab, Rbc, Rca }) {
  return {
    noSim: true,
    parts: [P('R', 'Rab', [0, 6], [12, 6], Rab), P('R', 'Rbc', [12, 6], [6, 0], Rbc), P('R', 'Rca', [6, 0], [0, 6], Rca)],
    wires: [], nets: { a: [0, 6], b: [12, 6], c: [6, 0] },
  };
}
/** The same terminals drawn as a wye (Ra, Rb, Rc meeting at a centre node) */
export function wye({ Ra, Rb, Rc }) {
  return {
    noSim: true,
    parts: [P('R', 'Ra', [0, 6], [6, 4], Ra), P('R', 'Rb', [12, 6], [6, 4], Rb), P('R', 'Rc', [6, 0], [6, 4], Rc)],
    wires: [], nets: { a: [0, 6], b: [12, 6], c: [6, 0] },
  };
}

// ---- operational amplifiers (op-amp output is node `out`) -----------------------------------------------------
/** Inverting amplifier. `fb` is the feedback part spec (resistor or capacitor); `A` = finite open-loop gain */
export function inverting({ Vin = 1, Rin = 1000, fb = R('Rf', 10000), A, src } = {}) {
  return S(
    [src || P('V', 'Vin', [0, 2], [0, 8], Vin), GND([0, 8]), P('R', 'Rin', [0, 2], [7, 2], Rin), { ...fb, a: [7, 0], b: [14, 0] }, OA('U1', [14, 3], A ? { gain: A } : {}), GND([10, 4])],
    [W([7, 2], [10, 2]), W([7, 2], [7, 0]), W([14, 0], [14, 3]), W([14, 3], [17, 3])],
    { in: [0, 2], x: [7, 2], out: [17, 3] },
  );
}
export function noninverting({ Vin = 1, R1 = 1000, Rf = 9000, A } = {}) {
  return S(
    [P('V', 'Vin', [0, 4], [0, 8], Vin), GND([0, 8]), OA('U1', [14, 3], A ? { gain: A } : {}), P('R', 'R1', [8, 2], [8, 8], R1), GND([8, 8]), P('R', 'Rf', [8, 0], [14, 0], Rf)],
    [W([0, 4], [10, 4]), W([10, 2], [8, 2]), W([8, 2], [8, 0]), W([14, 0], [14, 3]), W([14, 3], [17, 3])],
    { in: [0, 4], x: [8, 2], out: [17, 3] },
  );
}
export function buffer({ Vin = 1 } = {}) {
  return S(
    [P('V', 'Vin', [0, 4], [0, 8], Vin), GND([0, 8]), OA('U1', [14, 3])],
    [W([0, 4], [10, 4]), W([10, 2], [10, 0], [14, 0], [14, 3]), W([14, 3], [17, 3])],
    { in: [0, 4], out: [17, 3] },
  );
}
export function summing({ V1 = 1, V2 = 2, R1 = 1000, R2 = 2000, Rf = 4000 } = {}) {
  return S(
    [P('V', 'V1', [0, 0], [0, 4], V1), GND([0, 4]), P('V', 'V2', [0, 6], [0, 10], V2), GND([0, 10]), P('R', 'R1', [0, 0], [7, 0], R1), P('R', 'R2', [0, 6], [7, 6], R2), OA('U1', [15, 4]), GND([11, 5]), P('R', 'Rf', [9, -2], [15, -2], Rf)],
    [W([7, 0], [9, 0], [9, 3], [11, 3]), W([7, 6], [9, 6], [9, 3]), W([9, -2], [9, 0]), W([15, -2], [15, 4]), W([15, 4], [18, 4])],
    { x: [9, 3], out: [18, 4] },
  );
}

/** Unity-gain Sallen-Key low-pass filter driven by source `src` (a V part spec with position) */
export function sallenKey({ R1, R2, C1, C2, src }) {
  return S(
    [{ ...src, a: [0, 0], b: [0, 8] }, GND([0, 8]), P('R', 'R1', [0, 0], [6, 0], R1), P('R', 'R2', [6, 0], [12, 0], R2), P('C', 'C2', [12, 0], [12, 8], C2), GND([12, 8]), P('C', 'C1', [6, -3], [18, -3], C1), OA('U1', [18, 1], { flip: true })],
    [W([12, 0], [14, 0]), W([6, 0], [6, -3]), W([14, 2], [14, 4], [18, 4], [18, 1]), W([18, -3], [18, 1]), W([18, 1], [22, 1])],
    { x: [6, 0], y: [12, 0], out: [22, 1], in: [0, 0] },
  );
}

/** Source - Rs - coupled coils - load. Non-ideal (L1, L2, k) or ideal ({ideal:true, ratio: N2/N1}). */
export function coupled({ Vs = 10, Rs = 10, L1 = 0.1, L2 = 0.1, k = 0.8, RL = 100, ideal = false, ratio = 1 } = {}) {
  const xf = ideal ? { ideal: true, ratio } : { L1, L2, k };
  return S(
    [P('VAC', 'Vs', [0, 0], [0, 8], Vs), GND([0, 8]), P('R', 'Rs', [0, 0], [5, 0], Rs), XF('T1', [8, 0], xf), P('R', 'RL', [16, 0], [16, 8], RL)],
    [W([5, 0], [8, 0]), W([8, 4], [8, 8]), W([11, 4], [11, 8]), W([0, 8], [16, 8]), W([11, 0], [16, 0])],
    { p: [8, 0], s: [16, 0] },
  );
}

export { ladder, chain, R };
