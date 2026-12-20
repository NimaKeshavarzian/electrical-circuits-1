const r = String.raw;

export default {
  title: 'DC circuits',
  goal: r`The language of circuit analysis: charge, current, voltage and power; Ohm's law; and Kirchhoff's two laws. With these and the resistor combination rules you can already solve a large class of circuits.`,
  formulas: [
    { n: 'Current', f: r`i=\dfrac{dq}{dt}` },
    { n: 'Voltage', f: r`v=\dfrac{dw}{dq}` },
    { n: 'Power (passive sign convention)', f: r`p=vi` },
    { n: 'Ohm\'s law', f: r`v=Ri,\qquad i=Gv,\quad G=\dfrac1R` },
    { n: 'Power in a resistor', f: r`p=i^2R=\dfrac{v^2}{R}` },
    { n: 'KCL', f: r`\sum i_{\text{in}}=\sum i_{\text{out}}` },
    { n: 'KVL', f: r`\sum_{\text{loop}} v=0` },
    { n: 'Resistors in series', f: r`R_{eq}=R_1+R_2+\dots` },
    { n: 'Resistors in parallel', f: r`\dfrac1{R_{eq}}=\dfrac1{R_1}+\dfrac1{R_2}+\dots` },
    { n: 'Two resistors in parallel', f: r`R_{eq}=\dfrac{R_1R_2}{R_1+R_2}` },
    { n: 'Voltage divider', f: r`v_k=v_s\,\dfrac{R_k}{R_1+R_2}` },
    { n: 'Current divider', f: r`i_1=i_s\,\dfrac{R_2}{R_1+R_2}` },
    { n: 'Delta to wye', f: r`R_a=\dfrac{R_{ab}R_{ca}}{R_{ab}+R_{bc}+R_{ca}}` },
    { n: 'Wye to delta', f: r`R_{ab}=\dfrac{R_aR_b+R_bR_c+R_cR_a}{R_c}` },
  ],
  defs: [
    { n: 'Charge', d: 'Measured in coulombs (C). One electron carries $1.6\\times10^{-19}$ C.' },
    { n: 'Current', d: 'Rate of flow of charge, in amperes (A). Its reference arrow shows the direction positive charge would move.' },
    { n: 'Voltage', d: 'Energy per unit charge between two points, in volts (V). It is always measured across something.' },
    { n: 'Power', d: 'Rate of energy transfer, in watts (W). Positive $p=vi$ means the element absorbs power.' },
    { n: 'Passive sign convention', d: 'Current enters the terminal marked $+$. Then $p=vi>0$ means absorbing, $p<0$ means delivering.' },
    { n: 'Node', d: 'A point where two or more elements connect. A wire makes everything on it one node.' },
    { n: 'Branch', d: 'A single element, or a series chain of elements that carry the same current.' },
    { n: 'Loop', d: 'A closed path through the circuit that visits each node at most once.' },
    { n: 'Essential node', d: 'A node where three or more branches meet.' },
  ],
  s1: {
    title: 'Charge, current, voltage and power',
    intro: r`**Current** is the flow of charge: $i=dq/dt$. One ampere is one coulomb per second. **Voltage** is the energy needed to move one coulomb between two points: $v=dw/dq$. **Power** is the rate at which energy is used, and for an element it is simply $p=vi$.

Every current and voltage needs a **reference direction**. If the answer comes out negative, the real direction is opposite to the arrow you drew. That is not a mistake.`,
    note1: r`**Passive sign convention.** Draw the current arrow entering the $+$ terminal of the element. With that choice, $p=vi>0$ means the element absorbs power and $p<0$ means it delivers power. A source in a working circuit usually has $p<0$.`,
    lab1: 'A source driving one resistor. Change the voltage and the resistance. The source power is the negative of the resistor power, because the resistor absorbs everything the source delivers.',
    q1: { prompt: r`A charge of $%Q%$ flows past a point in a wire in $%t%$. Find the current.`, hint: r`$i=\dfrac{q}{t}$ for a steady flow.`, sol: r`$i=\dfrac{%Q%}{%t%}$.` },
    q2: { prompt: r`A resistor of $%R%$ has $%V%$ across it. How much power does it absorb?`, hint: r`Use $p=\dfrac{v^2}{R}$.`, sol: r`$p=\dfrac{(%V%)^2}{%R%}$.` },
    q3: { prompt: r`With the passive sign convention, a battery has $p=vi=-3$ W. What does this tell you?`, options: ['It absorbs 3 W (it is being charged).', 'It delivers 3 W to the rest of the circuit.', 'It is faulty.', 'It dissipates 3 W as heat.'], hint: 'Positive power means absorbing.', sol: 'Negative power under the passive sign convention means the element is delivering power.' },
  },
  s2: {
    title: "Ohm's law, nodes, loops and branches",
    intro: r`**Ohm's law** says the voltage across a resistor is proportional to the current through it: $v=Ri$. The constant $R$ is the resistance in ohms. Its inverse, $G=1/R$, is the conductance in siemens.

To talk about a circuit you need three words. A **node** is a point where elements join (a wire counts as one node). A **branch** is one element, or a series chain carrying one current. A **loop** is a closed path. A circuit with $b$ branches and $n$ essential nodes has $b-n+1$ independent loops.`,
    lab1: "The $v$–$i$ line of a resistor. The slope is $R$. A steeper line means a larger resistance.",
    q1: { prompt: r`In the circuit shown, count each series chain as one branch and use essential nodes only. How many independent loops does it have?`, options: ['1', '2', '3', '4'], hint: r`Branches: the source with $R_1$ is one branch, then $R_2$ and $R_3$. Essential nodes: node A and ground. Use $b-n+1$.`, sol: r`$b=3$ branches and $n=2$ essential nodes, so $b-n+1=2$ independent loops.` },
    q2: { prompt: r`A resistor draws $%I%$ when $%V%$ is across it. Find its resistance.`, hint: r`$R=v/i$.`, sol: r`$R=\dfrac{%V%}{%I%}$.` },
  },
  s3: {
    title: "Kirchhoff's laws",
    intro: r`**Kirchhoff's current law (KCL):** the currents entering a node add up to the currents leaving it. Charge cannot pile up at a node.

**Kirchhoff's voltage law (KVL):** around any closed loop the voltages add up to zero. Energy gained from sources equals energy used by elements.

Together with Ohm's law these are enough to solve any resistive circuit. In the lab, the two check readouts should always be zero.`,
    lab1: 'KCL at node A and KVL around the first loop. Change any value and both sums stay at zero. The arrows show the reference direction of each current.',
    note1: 'A **voltage divider** gives $v_k=v_s R_k/(R_1+R_2)$ for series resistors, and a **current divider** gives $i_1=i_s R_2/(R_1+R_2)$ for parallel ones. Notice that the current divider has the *other* resistor in the numerator.',
    q1: { prompt: r`Find the current through $R_3$ (reference direction downward).`, hint: r`First find the equivalent resistance seen by the source: $R_1+(R_2\parallel R_3)$. Then find the voltage at node A.`, sol: r`Total current $I_1=V_s/R_{eq}$. The voltage at A is $V_s-I_1R_1$, and $I_3=V_A/R_3$.` },
    q2: { prompt: r`The current source pushes current into the two parallel resistors. Find the current through $R_2$.`, hint: 'Use the current divider rule. The larger the other resistor, the more current comes your way.', sol: r`$I_2=I_s\dfrac{R_1}{R_1+R_2}$.` },
  },
  s4: {
    title: 'Series, parallel and star–delta',
    intro: r`Resistors in **series** share one current and their resistances add. Resistors in **parallel** share one voltage and their conductances add.

Some networks are neither. Three resistors in a triangle (**delta**) cannot be reduced by series-parallel rules, but they are equivalent to three resistors in a star (**wye**) that meet at a hidden centre node. The two networks behave identically when seen from terminals a, b and c.`,
    lab1: 'Equivalent resistance of three resistors in three arrangements.',
    lab2: 'Delta and wye. The wye values come from the conversion formulas. The six readouts at the bottom are resistances measured by the solver between each pair of terminals with the third left open. Each delta value equals its wye partner.',
    opt: { delta: 'Delta network', wye: 'Equivalent wye' },
    note1: r`Delta to wye: each wye resistor is the product of the two delta resistors touching its terminal, divided by the sum of all three. For equal resistors, $R_Y=R_\Delta/3$.`,
    q1: { prompt: r`Find the equivalent resistance seen by the source.`, hint: r`Combine $R_2$ and $R_3$ in parallel first, then add $R_1$ in series.`, sol: r`$R_{eq}=R_1+\dfrac{R_2R_3}{R_2+R_3}$.` },
    q2: { prompt: r`Convert the delta to a wye. Find $R_a$, the wye resistor that connects to terminal a.`, hint: r`$R_a$ is the product of the two delta resistors that touch terminal a, divided by the sum of all three.`, sol: r`$R_a=\dfrac{R_{ab}R_{ca}}{R_{ab}+R_{bc}+R_{ca}}$.` },
  },
};
