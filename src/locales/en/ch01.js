const r = String.raw;

export default {
  title: 'Standard functions',
  goal: r`Circuits are driven by signals. A handful of functions describe almost every signal you will meet: constants, sinusoids, steps, pulses, ramps and impulses. This chapter shows how to build them and how to differentiate and integrate them.`,
  formulas: [
    { n: 'Unit step', f: r`u(t)=\begin{cases}0 & t<0\\ 1 & t>0\end{cases}` },
    { n: 'Ramp', f: r`r(t)=t\,u(t)=\int_{-\infty}^{t}u(\tau)\,d\tau` },
    { n: 'Pulse', f: r`A\,[\,u(t-t_1)-u(t-t_2)\,]` },
    { n: 'Impulse', f: r`\delta(t)=\dfrac{du}{dt},\qquad \int_{-\infty}^{\infty}\delta(t)\,dt=1` },
    { n: 'Sifting property', f: r`\int x(t)\,\delta(t-t_0)\,dt=x(t_0)` },
    { n: 'Sinusoid', f: r`x(t)=A\sin(\omega t+\phi),\quad \omega=2\pi f=\dfrac{2\pi}{T}` },
    { n: 'Time shift', f: r`x(t-t_0)\ \text{is } x(t)\ \text{delayed by } t_0` },
    { n: 'Derivative of a sinusoid', f: r`\dfrac{d}{dt}\,A\sin\omega t=A\omega\cos\omega t` },
    { n: 'Derivative of a ramp', f: r`\dfrac{d}{dt}\,r(t)=u(t)` },
  ],
  defs: [
    { n: 'Signal', d: 'A voltage or current that changes with time.' },
    { n: 'Period T', d: 'The time after which a periodic signal repeats. Frequency is $f=1/T$ in hertz.' },
    { n: 'Unit step', d: 'Zero before $t=0$ and one after. It models a switch turning something on.' },
    { n: 'Ramp', d: 'The integral of a step: it starts at zero and grows with slope 1.' },
    { n: 'Impulse', d: 'An infinitely narrow, infinitely tall spike with area 1. It is the derivative of the step.' },
    { n: 'Time delay', d: 'Replacing $t$ by $t-t_0$ shifts a waveform to the right by $t_0$.' },
  ],
  s1: {
    title: 'Building-block signals',
    intro: r`Six functions cover most of what you will meet in circuits.

- A **constant** $A$ is what a battery provides.
- A **sinusoid** $A\sin(2\pi f t)$ is what the wall outlet provides.
- The **unit step** $u(t)$ is 0 before $t=0$ and 1 after. It models closing a switch.
- A **pulse** is a step followed by a delayed negative step.
- The **ramp** $r(t)=t\,u(t)$ grows linearly after $t=0$.
- The **impulse** $\delta(t)$ is an infinitely narrow spike with area 1.

Pick a function below and move the sliders. Replacing $t$ by $t-t_0$ delays the signal by $t_0$.`,
    lab1: 'Function explorer. Choose a function and change its amplitude, delay, frequency or width. The impulse is drawn as an arrow whose height is its area.',
    opt: { const: 'Constant', sin: 'Sinusoid', step: 'Unit step', pulse: 'Pulse', ramp: 'Ramp', impulse: 'Impulse' },
    note1: r`The step is a model, not a physical signal: no real voltage changes in zero time. It is still the right picture whenever the change is much faster than the circuit you are studying.`,
    q1: { prompt: r`Which function is zero for $t<0$ and equals $t$ for $t>0$?`, options: [r`$u(t)$`, r`$r(t)$`, r`$\delta(t)$`, r`$\sin t$`], hint: 'It grows linearly, so its slope is constant after $t=0$.', sol: r`That is the ramp $r(t)=t\,u(t)$. The step stays at 1, and the impulse is a spike at $t=0$ only.` },
    q2: { prompt: r`Evaluate $x(t)=%A%\,r(t-%t0%)$ at $t=%t%$ s.`, hint: r`The ramp is delayed by $%t0%$ s, so it starts growing at that time.`, sol: r`$x(%t%)=%A%\,(%t%-%t0%)$, because $r(\tau)=\tau$ for $\tau>0$.` },
  },
  s2: {
    title: 'Operations on functions',
    intro: r`New signals come from old ones by **adding**, **scaling**, **shifting** and **multiplying**.

A pulse is the difference of two steps: $A\,u(t-t_1)-A\,u(t-t_2)$ equals $A$ between $t_1$ and $t_2$ and zero elsewhere. Multiplying a sinusoid by a step switches it on at the instant the step turns on.

Watch how the dashed building blocks combine into the solid result.`,
    lab1: 'Combine signals. The dashed curves are the building blocks; the solid curve is their sum or product.',
    opt: { pulse: 'Pulse = step − delayed step', switched: 'Sinusoid switched on by a step' },
    q1: { prompt: r`A pulse has height $%A%$ and width $%w%$ s. What is the area under it?`, hint: 'Area of a rectangle: height times width.', sol: r`$%A%\times %w%$. This area is what stays constant when the pulse is squeezed narrower, which leads to the impulse.` },
  },
  s3: {
    title: 'Differentiation and integration',
    intro: r`Integrating a **step** gives a **ramp**. Differentiating a ramp gives back a step, and differentiating a step gives an **impulse**:

$$\delta(t)=\frac{du}{dt},\qquad u(t)=\frac{dr}{dt}$$

For sinusoids, differentiation multiplies the amplitude by $\omega$ and shifts the phase, which is why inductors and capacitors behave differently at different frequencies.

In the lab, the top plot shows $f(t)$ and its running integral. The bottom plot shows the derivative. Arrows are impulses and their labels give the area.`,
    lab1: 'Differentiate and integrate. Try the step: its derivative is an impulse, and its integral is a ramp.',
    note1: 'The integral of $f$ from the start of the plot is the area under $f$ so far, so it keeps growing while $f$ is positive.',
    q1: { prompt: r`What is the derivative of $5\,r(t)$?`, options: [r`$5\,u(t)$`, r`$5\,\delta(t)$`, r`$5\,r(t)$`, r`$0$`], hint: 'The slope of a ramp is constant for $t>0$.', sol: r`$\dfrac{d}{dt}\,r(t)=u(t)$, so the derivative of $5\,r(t)$ is $5\,u(t)$.` },
    q2: { prompt: r`Find the amplitude of $\dfrac{d}{dt}\big[%A%\sin(%w%\,t)\big]$.`, hint: r`Use $\dfrac{d}{dt}\sin\omega t=\omega\cos\omega t$.`, sol: r`The derivative is $%A%\cdot %w%\cos(%w%\,t)$, so the amplitude is $%A%\times %w%$.` },
    q3: { prompt: r`Find $\displaystyle\int_{0}^{%t%} %s%\,u(\tau)\,d\tau$.`, hint: 'The integrand is constant on the interval.', sol: r`$%s%\times %t%$. This is the ramp $%s%\,r(t)$ evaluated at $t=%t%$.` },
  },
};
