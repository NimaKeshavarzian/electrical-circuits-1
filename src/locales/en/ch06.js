const r = String.raw;

export default {
  title: 'Capacitors and inductors',
  goal: r`Resistors only burn energy. **Capacitors** and **inductors** store it, and their equations involve derivatives. They add memory to a circuit, which is the start of everything dynamic.`,
  formulas: [
    { n: 'Capacitor current', f: r`i=C\dfrac{dv}{dt}` },
    { n: 'Capacitor voltage', f: r`v(t)=v(t_0)+\dfrac1C\int_{t_0}^{t} i\,d\tau` },
    { n: 'Capacitor energy', f: r`W=\tfrac12Cv^2` },
    { n: 'Capacitors in parallel', f: r`C_{eq}=C_1+C_2+\dots` },
    { n: 'Capacitors in series', f: r`\dfrac1{C_{eq}}=\dfrac1{C_1}+\dfrac1{C_2}+\dots` },
    { n: 'Inductor voltage', f: r`v=L\dfrac{di}{dt}` },
    { n: 'Inductor current', f: r`i(t)=i(t_0)+\dfrac1L\int_{t_0}^{t} v\,d\tau` },
    { n: 'Inductor energy', f: r`W=\tfrac12Li^2` },
    { n: 'Inductors in series', f: r`L_{eq}=L_1+L_2+\dots` },
    { n: 'Inductors in parallel', f: r`\dfrac1{L_{eq}}=\dfrac1{L_1}+\dfrac1{L_2}+\dots` },
    { n: 'DC steady state', f: r`C\to\text{open circuit},\qquad L\to\text{short circuit}` },
  ],
  defs: [
    { n: 'Capacitance', d: 'The charge stored per volt, measured in farads (F).' },
    { n: 'Inductance', d: 'The flux linkage per ampere, measured in henries (H).' },
    { n: 'Continuity of capacitor voltage', d: 'A capacitor voltage cannot jump, because that would need an infinite current.' },
    { n: 'Continuity of inductor current', d: 'An inductor current cannot jump, because that would need an infinite voltage.' },
    { n: 'Steady state', d: 'The condition after all transients have died out and every voltage and current is constant (for a DC source).' },
  ],
  s1: {
    title: 'Capacitors',
    intro: r`A capacitor stores energy in an electric field. Its current is proportional to the **rate of change** of its voltage:

$$i=C\frac{dv}{dt}$$

So a constant voltage means zero current (an open circuit), and the voltage can never jump. Capacitors in parallel add, because the plate areas add. Capacitors in series combine like resistors in parallel.`,
    lab1: 'A sine source across a capacitor. The current is largest where the voltage changes fastest, which is at its zero crossings: the current **leads** the voltage by a quarter period.',
    q1: { prompt: r`The voltage on a $%C%$ capacitor rises at $%d%$. What is the current?`, hint: r`$i=C\,dv/dt$`, sol: r`$i=%C%\times %d%$.` },
    q2: { prompt: r`How much energy is stored in a $%C%$ capacitor charged to $%V%$?`, hint: r`$W=\tfrac12Cv^2$`, sol: r`$W=\tfrac12(%C%)(%V%)^2$.` },
    q3: { prompt: r`Two capacitors, $%a%$ and $%b%$, are connected in **parallel**. What is the equivalent capacitance?`, hint: 'Parallel capacitors add.', sol: r`$C_{eq}=%a%+%b%$.` },
    q4: { prompt: r`The same two capacitors, $%a%$ and $%b%$, are now in **series**. What is the equivalent capacitance?`, hint: r`Product over sum.`, sol: r`$C_{eq}=\dfrac{(%a%)(%b%)}{%a%+%b%}$.` },
  },
  s2: {
    title: 'Inductors',
    intro: r`An inductor stores energy in a magnetic field. It is the dual of the capacitor: its voltage is proportional to the rate of change of its current,

$$v=L\frac{di}{dt}$$

A constant current means zero voltage (a short circuit), and the current can never jump. Inductors combine like resistors: series values add and parallel values combine as reciprocals.`,
    lab1: 'A sine current through an inductor. The voltage is largest where the current changes fastest, so the voltage **leads** the current by a quarter period.',
    q1: { prompt: r`The current in a $%L%$ inductor rises at $%d%$. What voltage is across it?`, hint: r`$v=L\,di/dt$`, sol: r`$v=%L%\times %d%$.` },
    q2: { prompt: r`How much energy is stored in a $%L%$ inductor carrying $%I%$?`, hint: r`$W=\tfrac12Li^2$`, sol: r`$W=\tfrac12(%L%)(%I%)^2$.` },
    q3: { prompt: r`Two inductors, $%a%$ and $%b%$, are in **parallel**. What is the equivalent inductance?`, hint: r`Product over sum.`, sol: r`$L_{eq}=\dfrac{(%a%)(%b%)}{%a%+%b%}$.` },
  },
  s3: {
    title: 'DC steady state',
    intro: r`When all sources are constant and the circuit has settled, nothing changes with time, so $dv/dt=0$ and $di/dt=0$. A capacitor then carries no current (**open circuit**) and an inductor has no voltage (**short circuit**). Replace them, solve the resistor circuit, and then compute the stored energies.`,
    lab1: 'Source, $R_1$, a capacitor to ground, an inductor and $R_2$. In steady state the capacitor is open and the inductor is a wire, so the source drives $R_1$ and $R_2$ in series.',
    q1: { prompt: 'In DC steady state, a capacitor behaves like…', options: ['A short circuit', 'An open circuit', 'A resistor of 1 Ω', 'A voltage source'], hint: r`$i=C\,dv/dt$ with $dv/dt=0$.`, sol: 'No change in voltage means no current: an open circuit.' },
    q2: { prompt: 'In DC steady state, an inductor behaves like…', options: ['A short circuit', 'An open circuit', 'A current source', 'A capacitor'], hint: r`$v=L\,di/dt$ with $di/dt=0$.`, sol: 'No change in current means no voltage: a short circuit.' },
  },
};
