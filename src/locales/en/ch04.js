const r = String.raw;

export default {
  title: 'Circuit theorems',
  goal: r`Theorems let you simplify before you solve: add up the effect of each source separately, swap a voltage source for a current source, replace a whole network by two components, and decide which load takes the most power.`,
  formulas: [
    { n: 'Superposition', f: r`x=x'+x''+\dots\quad(\text{one independent source at a time})` },
    { n: 'Dead sources', f: r`V\to\text{short circuit},\qquad I\to\text{open circuit}` },
    { n: 'Source transformation', f: r`V_s=I_sR_s` },
    { n: 'Thévenin voltage', f: r`V_{th}=v_{oc}` },
    { n: 'Thévenin resistance', f: r`R_{th}=\dfrac{v_{oc}}{i_{sc}}` },
    { n: 'Norton current', f: r`I_N=i_{sc}=\dfrac{V_{th}}{R_{th}}` },
    { n: 'Load current from Thévenin', f: r`I_L=\dfrac{V_{th}}{R_{th}+R_L}` },
    { n: 'Power in the load', f: r`P_L=\dfrac{V_{th}^2R_L}{(R_{th}+R_L)^2}` },
    { n: 'Maximum power transfer', f: r`R_L=R_{th},\qquad P_{max}=\dfrac{V_{th}^2}{4R_{th}}` },
    { n: 'Efficiency', f: r`\eta=\dfrac{R_L}{R_L+R_{th}}` },
  ],
  defs: [
    { n: 'Linear circuit', d: 'A circuit made of linear elements (resistors, capacitors, inductors, dependent sources) and independent sources. Superposition works only for these.' },
    { n: 'Independent source', d: 'A voltage or current source whose value does not depend on anything else in the circuit.' },
    { n: 'Open-circuit voltage', d: 'The voltage at the terminals with nothing connected, $v_{oc}$.' },
    { n: 'Short-circuit current', d: 'The current through a wire placed across the terminals, $i_{sc}$.' },
    { n: 'Thévenin equivalent', d: 'A voltage source $V_{th}$ in series with a resistance $R_{th}$.' },
    { n: 'Norton equivalent', d: 'A current source $I_N$ in parallel with a resistance $R_{th}$.' },
  ],
  s1: {
    title: 'Superposition',
    intro: r`In a **linear circuit** the response to several sources is the sum of the responses to each source acting alone. To find the contribution of one source, turn the others off:

- an off **voltage source** becomes a **short circuit** (0 V),
- an off **current source** becomes an **open circuit** (0 A).

Superposition applies to voltages and currents, but **not to power**, because power is not linear in the sources.`,
    lab1: 'Use the check boxes to switch each source on or off and see the current through $R_2$. The readouts compute the contribution of each source alone; their sum equals the result with both on.',
    q1: { prompt: r`Use superposition to find the current in $R_2$ (downward) when both sources are on.`, hint: r`Solve twice: once with $V_2$ replaced by a short circuit and once with $V_1$ replaced by a short circuit. Then add the two currents with their signs.`, sol: r`$I_{R_2}=I'+I''$, where each part comes from one source with the other source shorted.` },
    q2: { prompt: 'To find the contribution of one voltage source with superposition, what do you replace a **current** source with?', options: ['An open circuit', 'A short circuit', 'A 1 Ω resistor', 'Nothing: leave it on'], hint: 'A zero-amp source carries no current.', sol: 'A current source set to zero carries no current, which is exactly an open circuit.' },
  },
  s2: {
    title: 'Source transformation',
    intro: r`A voltage source $V_s$ in series with a resistor $R_s$ behaves exactly like a current source $I_s=V_s/R_s$ in parallel with the same $R_s$, as far as the load can tell. Converting back and forth often turns a hard network into one you can simplify with series and parallel rules.

The arrow of the current source points toward the terminal that was the $+$ side of the voltage source.`,
    lab1: 'The same load in both forms. The load current and voltage are identical, even though the currents inside the sources differ.',
    opt: { V: 'Voltage source with series resistor', I: 'Current source with parallel resistor' },
    q1: { prompt: r`A $%V%$ source is in series with $%R%$. Find the current of the equivalent current source.`, hint: r`$I_s=V_s/R_s$`, sol: r`$I_s=\dfrac{%V%}{%R%}$.` },
    q2: { prompt: r`A $%V%$ source with $%Rs%$ in series drives a load of $%RL%$. Find the load current.`, hint: 'Just a single loop of three elements.', sol: r`$I_L=\dfrac{V_s}{R_s+R_L}=\dfrac{%V%}{%Rs%+%RL%}$.` },
  },
  s3: {
    title: 'Thévenin and Norton equivalents',
    intro: r`Any linear network seen from two terminals can be replaced by

- a **Thévenin** equivalent: a voltage source $V_{th}$ in series with $R_{th}$, or
- a **Norton** equivalent: a current source $I_N=V_{th}/R_{th}$ in parallel with $R_{th}$.

To find them:

1. Remove the load. $V_{th}$ is the **open-circuit voltage** at the terminals.
2. $R_{th}$ is the resistance seen from the terminals with all independent sources turned off. If the network has dependent sources, use $R_{th}=v_{oc}/i_{sc}$ instead.
3. Reconnect the load to the equivalent circuit.`,
    lab1: 'A network with load $R_L$ and its equivalents. Switch between the three views: the load current stays the same. The readouts show $V_{th}=V_sR_2/(R_1+R_2)$ and $R_{th}=R_3+R_1\\parallel R_2$.',
    opt: { orig: 'Original network', thev: 'Thévenin equivalent', nort: 'Norton equivalent' },
    note1: 'The equivalent circuit is only equivalent **at the terminals**. Power dissipated inside the original network is not the same as inside its equivalent.',
    q1: { prompt: r`Find $R_{th}$ seen by the load $R_L$ (turn the source off).`, hint: r`With the voltage source shorted, $R_1$ and $R_2$ are in parallel, and that combination is in series with $R_3$.`, sol: r`$R_{th}=R_3+\dfrac{R_1R_2}{R_1+R_2}$.` },
    q2: { prompt: r`Find the open-circuit voltage $V_{th}$ at the terminals where $R_L$ is connected.`, hint: r`With $R_L$ removed, no current flows in $R_3$, so $V_{th}$ is the voltage across $R_2$.`, sol: r`$V_{th}=V_s\dfrac{R_2}{R_1+R_2}$ (voltage divider).` },
    q3: { prompt: r`Find the current through $R_L$ (downward).`, hint: r`Use $I_L=\dfrac{V_{th}}{R_{th}+R_L}$.`, sol: r`Find $V_{th}$ and $R_{th}$ as in the previous two questions, then $I_L=V_{th}/(R_{th}+R_L)$.` },
  },
  s4: {
    title: 'Maximum power transfer',
    intro: r`A load takes power from a source with internal resistance $R_{th}$. If $R_L$ is tiny the voltage across it is tiny; if $R_L$ is huge the current is tiny. In between there is a peak.

$$P_L=\frac{V_{th}^2\,R_L}{(R_{th}+R_L)^2}$$

The peak occurs when $R_L=R_{th}$, and then $P_{max}=V_{th}^2/(4R_{th})$. At that point **half** of the source power is wasted in $R_{th}$, so efficiency is only 50%. Power systems avoid this operating point; signal circuits seek it.`,
    lab1: 'Move $R_L$ along the curve. The peak sits exactly at $R_L=R_{th}$ for every choice of $V_{th}$ and $R_{th}$.',
    q1: { prompt: r`A source has $V_{th}=%V%$ and $R_{th}=%R%$. What is the maximum power it can deliver to a load?`, hint: r`Choose $R_L=R_{th}$.`, sol: r`$P_{max}=\dfrac{V_{th}^2}{4R_{th}}=\dfrac{(%V%)^2}{4\times %R%}$.` },
    q2: { prompt: 'What is the efficiency when maximum power is delivered?', options: ['25%', '50%', '75%', '100%'], hint: r`$\eta=R_L/(R_L+R_{th})$ with $R_L=R_{th}$.`, sol: r`$\eta=\dfrac{R_{th}}{2R_{th}}=50\%$.` },
  },
};
