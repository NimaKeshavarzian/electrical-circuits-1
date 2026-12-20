const r = String.raw;

export default {
  title: 'Second-order circuits',
  goal: r`With two energy-storing elements (an inductor and a capacitor) energy can swing back and forth, so the response may **oscillate**. Everything is decided by two numbers: the damping $\alpha$ and the natural frequency $\omega_0$. The chapter ends with convolution, the general tool for any input.`,
  formulas: [
    { n: 'Characteristic equation', f: r`s^2+2\alpha s+\omega_0^2=0` },
    { n: 'Roots', f: r`s_{1,2}=-\alpha\pm\sqrt{\alpha^2-\omega_0^2}` },
    { n: 'Series RLC', f: r`\alpha=\dfrac{R}{2L},\quad \omega_0=\dfrac1{\sqrt{LC}}` },
    { n: 'Parallel RLC', f: r`\alpha=\dfrac1{2RC},\quad \omega_0=\dfrac1{\sqrt{LC}}` },
    { n: 'Damping ratio', f: r`\zeta=\dfrac{\alpha}{\omega_0}` },
    { n: 'Overdamped ($\alpha>\omega_0$)', f: r`v=Ae^{s_1t}+Be^{s_2t}` },
    { n: 'Critically damped ($\alpha=\omega_0$)', f: r`v=(A+Bt)\,e^{-\alpha t}` },
    { n: 'Underdamped ($\alpha<\omega_0$)', f: r`v=e^{-\alpha t}(A\cos\omega_dt+B\sin\omega_dt),\ \ \omega_d=\sqrt{\omega_0^2-\alpha^2}` },
    { n: 'Overshoot of the step response', f: r`e^{-\pi\zeta/\sqrt{1-\zeta^2}}` },
    { n: 'Critical resistance (series)', f: r`R=2\sqrt{L/C}` },
    { n: 'Sallen–Key low-pass', f: r`\omega_0=\dfrac1{\sqrt{R_1R_2C_1C_2}},\quad Q=\dfrac{\sqrt{R_1R_2C_1C_2}}{C_2(R_1+R_2)}` },
    { n: 'Convolution', f: r`y(t)=\int_0^t x(\tau)\,h(t-\tau)\,d\tau` },
  ],
  defs: [
    { n: 'Damping $\\alpha$', d: 'The rate at which the oscillation envelope decays, $e^{-\\alpha t}$.' },
    { n: 'Natural frequency $\\omega_0$', d: 'The frequency at which the circuit would oscillate with no resistance.' },
    { n: 'Overdamped', d: 'Two real, different roots. The response creeps to its final value without oscillating.' },
    { n: 'Critically damped', d: 'Two equal real roots. The fastest response with no overshoot.' },
    { n: 'Underdamped', d: 'A complex pair of roots. The response rings with damped frequency $\\omega_d$.' },
    { n: 'Impulse response $h(t)$', d: 'The output for a unit impulse input. It describes the circuit completely.' },
    { n: 'Convolution', d: 'The output of a linear circuit is the input weighted by the flipped, shifted impulse response.' },
  ],
  case: { under: 'underdamped', crit: 'critically damped', over: 'overdamped' },
  s1: {
    title: 'Series RLC: natural response',
    intro: r`A charged capacitor discharges through a resistor and an inductor. KVL gives

$$LC\,v''+RC\,v'+v=0\quad\Longrightarrow\quad s^2+2\alpha s+\omega_0^2=0,\quad \alpha=\frac R{2L},\ \omega_0=\frac1{\sqrt{LC}}.$$

The roots decide the shape. If $\alpha>\omega_0$ they are real (**overdamped**), if $\alpha=\omega_0$ they coincide (**critically damped**), and if $\alpha<\omega_0$ they are a complex pair (**underdamped**), giving an oscillation at $\omega_d=\sqrt{\omega_0^2-\alpha^2}$ inside a decaying envelope.

The initial conditions are $v(0)=V_0$ and $v'(0)=i(0)/C=0$, since the inductor current and the capacitor voltage cannot jump.`,
    lab1: 'Raise $R$ and the ringing disappears. The critical resistance is shown in the readouts. The dashed curve is the closed-form solution.',
    note1: 'In the series circuit more resistance means **more** damping. In the parallel circuit it is the other way round: $\\alpha=1/(2RC)$.',
    q1: { prompt: r`A series RLC circuit has $R=%R%$ and $L=%L%$. Find $\alpha$.`, hint: r`$\alpha=R/(2L)$`, sol: r`$\alpha=\dfrac{%R%}{2\times %L%}$.` },
    q2: { prompt: r`Find $\omega_0$ for $L=%L%$ and $C=%C%$.`, hint: r`$\omega_0=1/\sqrt{LC}$`, sol: r`$\omega_0=\dfrac1{\sqrt{%L%\times %C%}}$.` },
    q3: { prompt: r`What series resistance gives critical damping for $L=%L%$ and $C=%C%$?`, hint: r`Set $\alpha=\omega_0$.`, sol: r`$R=2\sqrt{L/C}$.` },
    q4: { prompt: 'The series RLC circuit is underdamped. What happens if you increase $R$ enough?', options: ['The oscillation dies out and the response becomes overdamped', 'The oscillation gets faster', 'Nothing changes', 'The circuit becomes unstable'], hint: r`$\alpha=R/(2L)$ grows with $R$.`, sol: r`When $\alpha$ passes $\omega_0$ the roots become real: overdamped.` },
  },
  s2: {
    title: 'Series RLC: step response',
    intro: r`Switch on a DC source $V_s$. The final value is $V_s$ (capacitor open), and the transient has the same form as the natural response:

$$v(t)=V_s+\text{(natural response with } v(0)-V_s\text{)}.$$

An underdamped circuit **overshoots** the final value by $e^{-\pi\zeta/\sqrt{1-\zeta^2}}$, where $\zeta=\alpha/\omega_0=\tfrac R2\sqrt{C/L}$.`,
    lab1: 'Watch the overshoot as you reduce $R$. For $\\zeta\\ge1$ there is no overshoot at all.',
    q1: { prompt: r`Find the damping ratio $\zeta$ of a series RLC circuit with $R=%R%$, $L=%L%$, $C=%C%$.`, hint: r`$\zeta=\dfrac R2\sqrt{C/L}$`, sol: r`$\zeta=\alpha/\omega_0$.` },
    q2: { prompt: r`Find the percentage overshoot of the step response for $R=%R%$, $L=%L%$, $C=%C%$.`, hint: r`First $\zeta$, then $100\,e^{-\pi\zeta/\sqrt{1-\zeta^2}}$.`, sol: r`Overshoot $=100\,e^{-\pi\zeta/\sqrt{1-\zeta^2}}\,\%$.` },
    q3: { prompt: 'What is the final value of the capacitor voltage in the step response?', options: ['Zero', 'Half of $V_s$', '$V_s$', 'It oscillates for ever'], hint: 'In DC steady state the capacitor is open and the inductor is short.', sol: 'No current flows at the end, so there is no drop across $R$ or $L$ and $v=V_s$.' },
  },
  s3: {
    title: 'Parallel RLC and active filters',
    intro: r`For the parallel RLC circuit the characteristic equation is the same, with $\alpha=1/(2RC)$ and $\omega_0=1/\sqrt{LC}$. The initial slope differs: $v'(0)=-(V_0/R+I_0)/C$.

Op-amp circuits can make second-order responses without inductors. The **Sallen–Key** low-pass filter below uses two resistors, two capacitors and a follower. Its frequency response has the second-order shape: flat, then falling at $-40$ dB/decade after $f_0$, with a peak near $f_0$ when $Q>1/\sqrt2$.`,
    lab1: 'Parallel RLC discharge. Here a bigger $R$ means **less** damping.',
    lab2: 'Sallen–Key low-pass with equal resistors. Make $C_1$ much larger than $C_2$ for a resonant peak. The schematic shows the phasors at $f_0$.',
    q1: { prompt: r`Find $\alpha$ for a parallel RLC circuit with $R=%R%$ and $C=%C%$.`, hint: r`$\alpha=1/(2RC)$`, sol: r`$\alpha=\dfrac1{2\times %R%\times %C%}$.` },
    q2: { prompt: 'For a parallel RLC circuit, increasing $R$ will…', options: ['Increase the damping', 'Reduce the damping', 'Change $\\omega_0$ only', 'Have no effect'], hint: r`$\alpha=1/(2RC)$`, sol: 'A larger $R$ draws less current away from the circuit, so the energy swings for longer: less damping.' },
  },
  s4: {
    title: 'Convolution',
    intro: r`If you know the impulse response $h(t)$ of a linear circuit, you can find its response to **any** input $x(t)$:

$$y(t)=\int_0^{t}x(\tau)\,h(t-\tau)\,d\tau.$$

Picture it as follows: flip $h$ around, slide it so its start sits at $t$, multiply it by $x$ point by point and take the area. Each small piece of $x$ is an impulse that produces its own decaying response, and the output is the sum of all of them.`,
    lab1: 'Slide $t$ (as a fraction of the plotted range). The area under the product curve is $y(t)$. The lower plot shows the whole output.',
    opt: { pulse: 'Rectangular pulse', ramp: 'Ramp', sine: 'Half-sine' },
    note1: 'The impulse response of the RC circuit is $h(t)=e^{-t/\\tau}/\\tau$. The plot scales $h$ and the product by $\\tau$ so they stay visible.',
    q1: { prompt: 'Which statement about convolution is true?', options: ['It works for any circuit, including nonlinear ones', 'It needs the step response, not the impulse response', 'It gives the response of a linear circuit with zero initial state to any input', 'It only works for sinusoidal inputs'], hint: 'Think about what the impulse response describes.', sol: 'Convolution needs linearity and time-invariance, and it gives the zero-state response.' },
  },
};
