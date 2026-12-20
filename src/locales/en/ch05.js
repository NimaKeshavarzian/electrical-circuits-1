const r = String.raw;

export default {
  title: 'Operational amplifiers',
  goal: r`An op-amp is a high-gain amplifier that, with **negative feedback**, gives precise gains set only by resistors. Two rules turn op-amp circuits into easy nodal equations.`,
  formulas: [
    { n: 'Golden rule 1 (ideal)', f: r`v_+=v_-` },
    { n: 'Golden rule 2 (ideal)', f: r`i_+=i_-=0` },
    { n: 'Inverting amplifier', f: r`v_{out}=-\dfrac{R_f}{R_{in}}\,v_{in}` },
    { n: 'Non-inverting amplifier', f: r`v_{out}=\left(1+\dfrac{R_f}{R_1}\right)v_{in}` },
    { n: 'Voltage follower', f: r`v_{out}=v_{in}` },
    { n: 'Summing amplifier', f: r`v_{out}=-R_f\left(\dfrac{v_1}{R_1}+\dfrac{v_2}{R_2}+\dots\right)` },
    { n: 'Finite open-loop gain A', f: r`v_{out}=A\,(v_+-v_-)` },
    { n: 'Non-inverting, finite A', f: r`\dfrac{v_{out}}{v_{in}}=\dfrac{G}{1+G/A},\quad G=1+\dfrac{R_f}{R_1}` },
  ],
  defs: [
    { n: 'Negative feedback', d: 'Part of the output is fed back to the inverting input so the output reduces its own cause.' },
    { n: 'Virtual short', d: 'With negative feedback and a huge gain, the two input voltages are forced to be equal.' },
    { n: 'Virtual ground', d: 'An inverting input held at 0 V by feedback while the non-inverting input is grounded.' },
    { n: 'Open-loop gain', d: 'The gain $A$ of the bare amplifier without feedback, typically $10^5$ or more.' },
    { n: 'Closed-loop gain', d: 'The gain of the whole circuit with feedback. It depends on the resistors, not on $A$.' },
  ],
  s1: {
    title: 'The ideal op-amp',
    intro: r`An ideal op-amp has infinite gain, infinite input resistance and zero output resistance. In a circuit with negative feedback two rules follow:

1. The two inputs are at the **same voltage**: $v_+=v_-$.
2. **No current** enters either input.

For the inverting amplifier below, $v_+=0$, so $v_-=0$: the inverting input is a **virtual ground**. The current in $R_{in}$ is $v_{in}/R_{in}$. It cannot enter the op-amp, so it all flows through $R_f$, and $v_{out}=-R_f\,v_{in}/R_{in}$.`,
    lab1: 'Inverting amplifier. The inverting input stays at 0 V whatever you do, and the gain is set only by the two resistors.',
    note1: 'The output of a real op-amp cannot go above its supply voltages. Here the op-amp is ideal, so the output is unlimited.',
    q1: { prompt: 'Find the output voltage of the inverting amplifier.', hint: r`$v_{out}=-\dfrac{R_f}{R_{in}}v_{in}$`, sol: r`Use the virtual ground: $i=v_{in}/R_{in}$ flows through $R_f$, so $v_{out}=-R_fi$.` },
    q2: { prompt: 'An op-amp has negative feedback. What is true of its input terminals?', options: ['They carry large currents', 'They are at different voltages', 'They are at the same voltage and carry no current', 'Both are grounded'], hint: 'Think of the two golden rules.', sol: 'Feedback forces $v_+=v_-$ and the ideal input resistance is infinite, so the input currents are zero.' },
  },
  s2: {
    title: 'Basic configurations',
    intro: r`Apply the two rules and write KCL at the inverting input.

- **Inverting**: gain $-R_f/R_1$.
- **Non-inverting**: the input goes to $v_+$, so $v_-=v_{in}$, and $R_1,R_f$ form a divider: gain $1+R_f/R_1$.
- **Follower (buffer)**: $R_f=0$, $R_1=\infty$, gain $1$. It has no gain but isolates a source from a load.
- **Summing**: each input pushes a current $v_k/R_k$ into the virtual ground, and the currents add up in $R_f$.`,
    lab1: 'Choose a configuration. In the summing amplifier $R_2=2R_1$. The output follows the formula.',
    opt: { inv: 'Inverting', non: 'Non-inverting', buf: 'Voltage follower', sum: 'Summing' },
    q1: { prompt: 'Find the output voltage of this non-inverting amplifier.', hint: r`$v_{out}=(1+R_f/R_1)v_{in}$`, sol: r`The divider gives $v_-=v_{out}R_1/(R_1+R_f)=v_{in}$.` },
    q2: { prompt: 'Find the output voltage of this summing amplifier.', hint: r`KCL at the virtual ground: $v_1/R_1+v_2/R_2+v_{out}/R_f=0$.`, sol: r`$v_{out}=-R_f\left(\dfrac{v_1}{R_1}+\dfrac{v_2}{R_2}\right)$.` },
    q3: { prompt: 'Which configuration can have a gain between 0 and 1 in magnitude without extra parts?', options: ['Non-inverting', 'Inverting', 'None: you need extra parts', 'Follower'], hint: r`Inverting gain is $R_f/R_1$, which can be any positive number.`, sol: r`Inverting gain $R_f/R_{in}<1$ is possible by choosing $R_f<R_{in}$. The non-inverting gain is always at least $1$.` },
  },
  s3: {
    title: 'A real op-amp: finite gain',
    intro: r`A real op-amp has a large but finite gain $A$ (and the output obeys $v_{out}=A(v_+-v_-)$). The non-inverting circuit then has gain

$$\frac{v_{out}}{v_{in}}=\frac{G}{1+G/A},\qquad G=1+\frac{R_f}{R_1}$$

so the ideal result is reached when $A\gg G$. The error is about $G/A$.`,
    lab1: 'Lower $A$ and watch the closed-loop gain fall away from the ideal value. The curve shows gain against $A$.',
    q1: { prompt: r`A non-inverting amplifier has ideal gain $G=%G%$ and open-loop gain $A=%A%$. What is its actual gain?`, hint: r`$G/(1+G/A)$`, sol: r`$\dfrac{%G%}{1+%G%/%A%}$.` },
  },
};
