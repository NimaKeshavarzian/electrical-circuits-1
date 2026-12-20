const r = String.raw;

export default {
  title: 'AC steady state',
  goal: r`With a sinusoidal source every voltage and current in a linear circuit is a sinusoid of the **same frequency**. Phasors turn the differential equations into complex algebra: resistors, inductors and capacitors all become **impedances**, and all the DC methods work again.`,
  lead: 'leads $v_1$', lag: 'lags $v_1$', inphase: 'in phase with $v_1$',
  formulas: [
    { n: 'Sinusoid', f: r`v(t)=V_m\cos(\omega t+\varphi)` },
    { n: 'Angular frequency', f: r`\omega=2\pi f=\dfrac{2\pi}{T}` },
    { n: 'Phasor', f: r`\mathbf V=V_m\angle\varphi=V_me^{j\varphi}` },
    { n: 'Back to time', f: r`v(t)=\operatorname{Re}\{\mathbf V e^{j\omega t}\}` },
    { n: 'RMS value', f: r`V_{rms}=\dfrac{V_m}{\sqrt2}` },
    { n: 'Impedance', f: r`\mathbf Z=\dfrac{\mathbf V}{\mathbf I}=R+jX` },
    { n: 'Resistor', f: r`Z_R=R` },
    { n: 'Inductor', f: r`Z_L=j\omega L` },
    { n: 'Capacitor', f: r`Z_C=\dfrac1{j\omega C}=-\dfrac{j}{\omega C}` },
    { n: 'Magnitude and angle', f: r`|Z|=\sqrt{R^2+X^2},\quad \theta=\tan^{-1}\dfrac XR` },
    { n: 'Admittance', f: r`\mathbf Y=\dfrac1{\mathbf Z}=G+jB` },
    { n: 'Series resonance', f: r`\omega_0=\dfrac1{\sqrt{LC}},\quad X=0` },
    { n: 'Quality factor and bandwidth', f: r`Q=\dfrac{\omega_0L}{R},\quad B=\dfrac{f_0}{Q}` },
    { n: 'First-order low-pass', f: r`H(j\omega)=\dfrac1{1+j\omega/\omega_c},\ \ \omega_c=\dfrac1{RC}` },
  ],
  defs: [
    { n: 'Phasor', d: 'A complex number holding the amplitude and phase of a sinusoid. The frequency is understood.' },
    { n: 'Leading and lagging', d: 'If $\\varphi>0$ a sinusoid reaches its peak **earlier** than the reference: it leads.' },
    { n: 'Reactance $X$', d: 'The imaginary part of an impedance. $X_L=\\omega L>0$, $X_C=-1/\\omega C<0$.' },
    { n: 'Resonance', d: 'The frequency where the total reactance is zero and the impedance is purely resistive.' },
    { n: 'Transfer function', d: '$H(j\\omega)=\\mathbf V_{out}/\\mathbf V_{in}$, the output phasor divided by the input phasor.' },
    { n: 'Bandwidth', d: 'The width of the band between the two points where the power is half of the peak ($-3$ dB).' },
  ],
  s1: {
    title: 'Sinusoids and phasors',
    intro: r`A sinusoid $v=V_m\cos(\omega t+\varphi)$ has three numbers: amplitude $V_m$, angular frequency $\omega$ and phase $\varphi$. In a linear circuit driven at one frequency $\omega$ is the same everywhere, so only $V_m$ and $\varphi$ matter. Collect them in a **phasor**, a complex number $\mathbf V=V_m\angle\varphi$.

Adding two sinusoids of the same frequency is just adding their phasors like vectors. Differentiation turns into multiplication by $j\omega$, which is why derivative equations become algebra.`,
    lab1: 'Change the phase of $v_2$ and watch the waveforms and the phasors together. The dashed sum matches the vector sum.',
    lead: 'leads $v_1$', lag: 'lags $v_1$', inphase: 'in phase with $v_1$',
    q1: { prompt: r`A mains voltage has a peak value of $%A%$. What is its RMS value?`, hint: r`$V_{rms}=V_m/\sqrt2$`, sol: r`$V_{rms}=%A%/\sqrt2$.` },
    q2: { prompt: r`Find the angular frequency of a $%f%$ source.`, hint: r`$\omega=2\pi f$`, sol: r`$\omega=2\pi\times %f%$.` },
    q3: { prompt: r`Two voltages of the same frequency are $90^\circ$ apart, with peak values $%a%$ and $%b%$. What is the peak value of their sum?`, hint: 'The phasors form a right angle.', sol: r`$|V|=\sqrt{a^2+b^2}$.` },
  },
  s2: {
    title: 'Impedance',
    intro: r`With phasors Ohm's law holds for every element, $\mathbf V=\mathbf Z\mathbf I$:

- resistor: $Z_R=R$ (current in phase with voltage),
- inductor: $Z_L=j\omega L$ (the current **lags** the voltage by $90^\circ$),
- capacitor: $Z_C=1/(j\omega C)$ (the current **leads** the voltage by $90^\circ$).

Impedances in series add and in parallel combine like resistors, and KVL and KCL hold for phasors. The impedance $Z=R+jX$ has a magnitude $\sqrt{R^2+X^2}$ and an angle $\theta=\tan^{-1}(X/R)$.`,
    lab1: 'Series RLC circuit at one frequency. Change $f$ and watch $Z_L$ grow and $Z_C$ shrink. At $f_0$ the reactances cancel.',
    phasors: 'Voltage phasors added head to tail',
    note1: 'The voltages across $L$ and $C$ point in opposite directions, so they can each be **larger than the source** near resonance.',
    q1: { prompt: r`Find the reactance of a $%L%$ inductor at $%f%$.`, hint: r`$X_L=\omega L=2\pi fL$`, sol: r`$X_L=2\pi\times %f%\times %L%$.` },
    q2: { prompt: r`Find the magnitude of the reactance of a $%C%$ capacitor at $%f%$.`, hint: r`$|X_C|=1/(2\pi fC)$`, sol: r`$|X_C|=\dfrac1{2\pi\times %f%\times %C%}$.` },
    q3: { prompt: r`A series circuit has $R=%R%$ and a net reactance of $%X%$. Find $|Z|$.`, hint: r`$|Z|=\sqrt{R^2+X^2}$`, sol: r`$|Z|=\sqrt{%R%^2+%X%^2}$.` },
    q4: { prompt: r`Find the angle of $\mathbf Z=%R%+j(%X%)$ in degrees.`, hint: r`$\theta=\operatorname{atan2}(X,R)$`, sol: r`$\theta=\tan^{-1}(X/R)$. A negative reactance (capacitive) gives a negative angle.` },
    q5: { prompt: 'In an ideal inductor the current…', options: ['Leads the voltage by $90^\\circ$', 'Lags the voltage by $90^\\circ$', 'Is in phase with the voltage', 'Lags the voltage by $180^\\circ$'], hint: r`$\mathbf I=\mathbf V/(j\omega L)$ and $1/j=-j$.`, sol: r`$\mathbf I=-j\,\mathbf V/(\omega L)$, a rotation by $-90^\circ$.` },
  },
  s3: {
    title: 'Analysis with phasors',
    intro: r`Replace each element by its impedance and each source by its phasor. Then every technique from the earlier chapters works unchanged, now with complex numbers: voltage and current dividers, nodal and mesh analysis, superposition (for sources of the same frequency), source transformation and Thévenin/Norton equivalents.

Superposition is the only way to analyse sources of **different** frequencies: solve each frequency separately and add the results in the **time domain**.`,
    lab1: 'The RC divider with a load. The Thévenin equivalent $(V_{th},Z_{th})$ seen by $R_L$ predicts the same load current as the solver.',
    q1: { prompt: r`A $%V%$ source drives a series circuit of $R=%R%$ and a net reactance of $%X%$. Find the peak current.`, hint: r`$I_m=V_m/|Z|$`, sol: r`$I_m=%V%/\sqrt{%R%^2+%X%^2}$.` },
    q2: { prompt: r`A series $R=%R%$ and a capacitor of reactance $%X%$ form a divider. What is $|V_C|/|V_s|$?`, hint: r`$\dfrac{|V_C|}{|V_s|}=\dfrac{|X_C|}{\sqrt{R^2+X_C^2}}$`, sol: r`The voltage divider with complex impedances: $|V_C/V_s|=X_C/\sqrt{R^2+X_C^2}$.` },
  },
  s4: {
    title: 'Resonance and frequency response',
    intro: r`The transfer function $H(j\omega)=\mathbf V_{out}/\mathbf V_{in}$ shows how a circuit treats each frequency. Plotting $20\log_{10}|H|$ against $\log f$ is a **Bode plot**.

In the series RLC circuit with the output across $R$, the reactances cancel at $\omega_0=1/\sqrt{LC}$. The impedance is smallest ($=R$), the current is largest, and the circuit passes a band around $f_0$ whose width is $B=f_0/Q$, with $Q=\omega_0L/R$. It is a **band-pass filter**. A higher $Q$ gives a narrower, sharper peak.`,
    lab1: 'Reduce $R$ to raise $Q$. The gain at $f_0$ is exactly 1 and the phase passes through zero.',
    q1: { prompt: r`Find the resonant frequency of a series circuit with $L=%L%$ and $C=%C%$.`, hint: r`$f_0=\dfrac1{2\pi\sqrt{LC}}$`, sol: r`$f_0=\dfrac1{2\pi\sqrt{%L%\times %C%}}$.` },
    q2: { prompt: r`At resonance a $%V%$ source drives a series RLC circuit with $R=%R%$. Find the current.`, hint: 'The reactances cancel.', sol: r`$I=V_m/R$.` },
    q3: { prompt: 'What does a higher $Q$ do to a series resonant band-pass filter?', options: ['Makes the passband narrower', 'Makes the passband wider', 'Moves $f_0$ up', 'Removes the resonance'], hint: r`$B=f_0/Q$`, sol: r`Bandwidth is $B=f_0/Q$, so a larger $Q$ means a narrower band.` },
  },
};
