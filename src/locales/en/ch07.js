const r = String.raw;

export default {
  title: 'First-order circuits',
  goal: r`A circuit with one energy-storing element and resistors obeys a first-order differential equation. Its voltages and currents move **exponentially** from the starting value towards the final value, with one time constant.`,
  formulas: [
    { n: 'Time constant (RC)', f: r`\tau=RC` },
    { n: 'Time constant (RL)', f: r`\tau=\dfrac{L}{R}` },
    { n: 'Natural response (RC)', f: r`v(t)=V_0\,e^{-t/\tau}` },
    { n: 'General first-order response', f: r`x(t)=x_\infty+\bigl(x(0^+)-x_\infty\bigr)e^{-t/\tau}` },
    { n: 'RC step response', f: r`v(t)=V_s+(V_0-V_s)\,e^{-t/\tau}` },
    { n: 'RL step response', f: r`i(t)=\dfrac{V_s}{R}+\Bigl(I_0-\dfrac{V_s}{R}\Bigr)e^{-t/\tau}` },
    { n: 'Time to reach a level', f: r`t=\tau\ln\dfrac{x(0^+)-x_\infty}{x(t)-x_\infty}` },
    { n: 'Unit step response (RC)', f: r`s(t)=\bigl(1-e^{-t/\tau}\bigr)u(t)` },
    { n: 'Impulse response (RC)', f: r`h(t)=\dfrac{1}{\tau}\,e^{-t/\tau}\,u(t)=\dfrac{ds}{dt}` },
    { n: 'Response to a narrow pulse', f: r`v(t)\approx A\,h(t),\quad A=\text{pulse area}` },
  ],
  defs: [
    { n: 'Natural (source-free) response', d: 'The response of a circuit with no source, driven only by the energy stored initially.' },
    { n: 'Forced response', d: 'The part of the response set by the source; for a DC source it equals the final value $x_\\infty$.' },
    { n: 'Time constant $\\tau$', d: 'The time for the exponential to cover $63.2\\%$ of the way to its final value.' },
    { n: 'Transient', d: 'The part of the response that dies out, here $\\propto e^{-t/\\tau}$. After about $5\\tau$ it is under $1\\%$.' },
    { n: 'Impulse response', d: 'The response to a unit impulse $\\delta(t)$, the derivative of the step response.' },
  ],
  s1: {
    title: 'Natural response of an RC circuit',
    intro: r`A charged capacitor $C$ is connected across a resistor $R$. KCL gives $C\,dv/dt+v/R=0$, so

$$v(t)=V_0\,e^{-t/\tau},\qquad \tau=RC.$$

After one time constant the voltage has fallen to $36.8\%$ of the initial value, after $5\tau$ to under $1\%$.`,
    lab1: 'A capacitor discharging through a resistor. The dashed curve is the formula. Marks show $\\tau$ and $5\\tau$.',
    q1: { prompt: r`Find the time constant of an RC circuit with $R=%R%$ and $C=%C%$.`, hint: r`$\tau=RC$`, sol: r`$\tau=%R%\times %C%$.` },
    q2: { prompt: r`A capacitor $C=%C%$ with $V_0=%V0%$ discharges through $R=%R%$. Find $v$ at $t=%t%$.`, hint: r`The time is a whole number of time constants.`, sol: r`$v=V_0e^{-t/\tau}$ with $\tau=RC$.` },
    q3: { prompt: r`$R=%R%$, $C=%C%$. How long does it take for $v$ to fall to $10\%$ of $V_0$?`, hint: r`Solve $e^{-t/\tau}=0.1$.`, sol: r`$t=\tau\ln 10\approx 2.303\,\tau$.` },
    q4: { prompt: r`After $5\tau$, a discharging capacitor has lost about…`, options: ['63% of its voltage', '95% of its voltage', '99.3% of its voltage', '100% of its voltage'], hint: r`$e^{-5}\approx 0.0067$`, sol: r`$1-e^{-5}\approx 99.3\%$. It never reaches $100\%$ exactly.` },
  },
  s2: {
    title: 'Step response and complete response',
    intro: r`With a DC source $V_s$ switched on at $t=0$ the capacitor voltage moves from its starting value $V_0$ to the final value $V_s$:

$$v(t)=V_s+(V_0-V_s)\,e^{-t/\tau}.$$

Every first-order response has this shape, so you only need three numbers: the **initial value** $x(0^+)$, the **final value** $x_\infty$ (capacitor open, inductor short) and $\tau$. Remember that the capacitor voltage is continuous: $v(0^+)=v(0^-)$.`,
    lab1: 'A step of $V_s$ applied through $R$. Try a nonzero $V_0$: the curve starts at $V_0$ and still approaches $V_s$.',
    q1: { prompt: r`A capacitor starts uncharged. A $%Vs%$ step is applied through $R=%R%$ to $C=%C%$. Find $v$ at $t=%t%$.`, hint: r`$v=V_s(1-e^{-t/\tau})$`, sol: r`$v=V_s\bigl(1-e^{-t/\tau}\bigr)$ with $\tau=RC$.` },
    q2: { prompt: r`The capacitor starts at $V_0=%V0%$ and a $%Vs%$ step is applied through $R=%R%$ to $C=%C%$. Find $v$ at $t=%t%$.`, hint: r`$v=V_s+(V_0-V_s)e^{-t/\tau}$`, sol: r`Use the complete response formula.` },
    q3: { prompt: r`An uncharged capacitor is connected through $R=%R%$ to a $%Vs%$ source. What is the current at $t=0^+$?`, hint: 'The capacitor voltage cannot jump, so it still has 0 V across it.', sol: r`$i(0^+)=V_s/R$.` },
  },
  s3: {
    title: 'RL circuits',
    intro: r`The inductor is the dual of the capacitor. The **current** is continuous, and the time constant is $\tau=L/R$. With a step $V_s$ and an initial current $I_0$:

$$i(t)=\frac{V_s}{R}+\Bigl(I_0-\frac{V_s}{R}\Bigr)e^{-t/\tau}$$

At $t=0^+$ the inductor still carries $I_0$, so the resistor has $RI_0$ and the inductor takes the rest of the source voltage. At the end the inductor is a short circuit.`,
    lab1: 'Step response of an RL circuit. The upper plot is the current and the lower plot is the inductor voltage, which jumps at $t=0$ and decays to zero.',
    q1: { prompt: r`Find the time constant of an RL circuit with $R=%R%$ and $L=%L%$.`, hint: r`$\tau=L/R$`, sol: r`$\tau=%L%/%R%$.` },
    q2: { prompt: r`A $%Vs%$ step is applied to $R=%R%$ in series with $L=%L%$ (starting from zero current). Find the current at $t=%t%$.`, hint: r`$i=\dfrac{V_s}{R}(1-e^{-t/\tau})$`, sol: r`$\tau=L/R$, and $t$ is a whole number of time constants.` },
  },
  s4: {
    title: 'Pulse and impulse response',
    intro: r`The **unit step response** of the RC circuit (output across $C$) is $s(t)=1-e^{-t/\tau}$. Its derivative is the **impulse response**

$$h(t)=\frac1\tau e^{-t/\tau}u(t).$$

A short pulse of area $A$ (height times width) acts like an impulse of weight $A$ when its width is much smaller than $\tau$, so the output is close to $A\,h(t)$. The same is true of any linear circuit, and it leads to convolution in the next chapter.`,
    lab1: 'A rectangular pulse into an RC circuit. Make $t_w/\\tau$ small and the output matches the dashed impulse-response curve scaled by the pulse area.',
    note1: 'When the pulse is longer than a few time constants, the output reaches $V_p$ before the pulse ends, and then decays: the circuit follows the pulse.',
    q1: { prompt: 'For which pulse width does the RC output look like $A\\,h(t)$?', options: ['A width much smaller than the time constant', 'A width of exactly one time constant', 'A width much larger than the time constant', 'Any width'], hint: 'The circuit cannot respond to details much faster than $\\tau$.', sol: 'If $t_w\\ll\\tau$ the pulse is an impulse as far as the circuit is concerned.' },
  },
};
