const r = String.raw;

export default {
  title: 'AC power',
  goal: r`In AC circuits the power pulses at twice the line frequency, and with reactive loads some of it just swings back and forth. Real, reactive and apparent power describe the three parts, and the power factor tells how well a load uses the current.`,
  tri: 'Power triangle',
  formulas: [
    { n: 'Instantaneous power', f: r`p(t)=v(t)\,i(t)` },
    { n: 'Average (real) power', f: r`P=\tfrac12V_mI_m\cos\theta=V_{rms}I_{rms}\cos\theta` },
    { n: 'Resistor power', f: r`P=I_{rms}^2R=\dfrac{V_{rms}^2}{R}` },
    { n: 'RMS value', f: r`V_{rms}=\sqrt{\dfrac1T\int_0^Tv^2dt}=\dfrac{V_m}{\sqrt2}` },
    { n: 'Complex power', f: r`\mathbf S=\mathbf V_{rms}\mathbf I_{rms}^{*}=P+jQ` },
    { n: 'Reactive power', f: r`Q=V_{rms}I_{rms}\sin\theta` },
    { n: 'Apparent power', f: r`|S|=V_{rms}I_{rms}=\sqrt{P^2+Q^2}` },
    { n: 'Power factor', f: r`pf=\cos\theta=\dfrac{P}{|S|}` },
    { n: 'Load with impedance $Z$', f: r`\mathbf S=I_{rms}^2\,\mathbf Z=\dfrac{V_{rms}^2}{\mathbf Z^{*}}` },
    { n: 'Capacitor for correction', f: r`C=\dfrac{P(\tan\theta_1-\tan\theta_2)}{\omega V_{rms}^2}` },
    { n: 'AC maximum power', f: r`\mathbf Z_L=\mathbf Z_{th}^{*},\quad P_{max}=\dfrac{V_{th,m}^2}{8R_{th}}` },
  ],
  defs: [
    { n: 'Real power $P$ (W)', d: 'The average power converted to heat, light or work.' },
    { n: 'Reactive power $Q$ (var)', d: 'The power that swings in and out of inductors and capacitors. It is positive for an inductive load and negative for a capacitive load.' },
    { n: 'Apparent power $|S|$ (VA)', d: 'The product of the RMS voltage and current. Wires and transformers must be rated for it.' },
    { n: 'Power factor', d: 'The ratio of real power to apparent power. Lagging means the load is inductive; leading means it is capacitive.' },
    { n: 'RMS', d: 'The DC value that would deliver the same average power in a resistor.' },
  ],
  s1: {
    title: 'Instantaneous and average power',
    intro: r`With $v=V_m\cos\omega t$ and $i=I_m\cos(\omega t-\theta)$ the instantaneous power is

$$p=\tfrac12V_mI_m\cos\theta+\tfrac12V_mI_m\cos(2\omega t-\theta).$$

The second term averages to zero. The **average power** is $P=\tfrac12V_mI_m\cos\theta$. With $\theta=90^\circ$ (a pure inductor or capacitor) the average is zero: energy goes in and comes back out. A resistor has $\theta=0$ and a power that is never negative.

The **RMS** value is the DC value that heats a resistor equally. For a sinusoid it is $V_m/\sqrt2$.`,
    lab1: 'The dotted curve is the power. It oscillates at twice the frequency. Its average equals $P$, and for $\\theta\\neq0$ it dips below zero when energy returns to the source.',
    q1: { prompt: r`A load has $v=%V%\cos\omega t$ and $i=%I%\cos(\omega t-%th%^\circ)$ with amplitudes as given. Find the average power.`, hint: r`$P=\tfrac12V_mI_m\cos\theta$`, sol: r`$P=\tfrac12(%V%)(%I%)\cos %th%^\circ$.` },
    q2: { prompt: r`A resistor $%R%$ is connected to a $%V%$ RMS source. Find the average power.`, hint: r`$P=V_{rms}^2/R$`, sol: r`$P=\dfrac{(%V%)^2}{%R%}$.` },
  },
  s2: {
    title: 'Complex power',
    intro: r`Collect real and reactive power in one complex number:

$$\mathbf S=\mathbf V_{rms}\mathbf I_{rms}^{*}=P+jQ.$$

Its real part is the average power, its imaginary part is the reactive power and its magnitude is the apparent power. The three form the **power triangle**, whose angle is the impedance angle $\theta$. For a load $Z=R+jX$ these are $P=I_{rms}^2R$ and $Q=I_{rms}^2X$.`,
    lab1: 'A load $R+jX$ on an RMS source. Make $X$ negative to see a capacitive load, where $Q<0$ and the power factor leads.',
    tri: 'Power triangle',
    q1: { prompt: r`A load $R=%R%$ in series with $X=%X%$ (inductive) is connected to a $%V%$ RMS source. Find the real power.`, hint: r`$P=I_{rms}^2R$ with $I_{rms}=V/|Z|$.`, sol: r`$P=\dfrac{V^2R}{R^2+X^2}$.` },
    q2: { prompt: r`The same load: $R=%R%$, $X=%X%$, source $%V%$ RMS. Find the reactive power.`, hint: r`$Q=I_{rms}^2X$`, sol: r`$Q=\dfrac{V^2X}{R^2+X^2}$.` },
    q3: { prompt: r`A load takes $P=%P%$ and $Q=%Q%$. Find the apparent power.`, hint: 'The power triangle is a right triangle.', sol: r`$|S|=\sqrt{P^2+Q^2}$.` },
    q4: { prompt: 'Which load has a **leading** power factor?', options: ['A resistor', 'An inductive load', 'A capacitive load', 'None of these'], hint: r`A capacitor's current leads its voltage.`, sol: 'A capacitive load has $Q<0$ and its current leads the voltage.' },
  },
  s3: {
    title: 'Power-factor correction',
    intro: r`A low power factor means a large current for the same useful power. That current heats the lines and needs thick cables. Most industrial loads are inductive, so a **capacitor in parallel** supplies part of their reactive power locally. The real power is unchanged, because the capacitor draws none.

$$Q_C=P(\tan\theta_{old}-\tan\theta_{new}),\qquad C=\frac{Q_C}{\omega V_{rms}^2}.$$`,
    lab1: 'In the triangle the capacitor $Q_C$ pulls the reactive part down while $P$ stays fixed. The line current $I=P/(V\\,pf)$ drops.',
    q1: { prompt: r`A load takes $%P%$ at a lagging power factor of $%pf%$. How much reactive power does it draw?`, hint: r`$Q=P\tan(\cos^{-1}pf)$`, sol: r`$Q=P\tan\theta$ with $\theta=\cos^{-1}(%pf%)$.` },
    q2: { prompt: 'A parallel capacitor is added to an inductive load. What happens to the real power taken by the load and to the line current?', options: ['Real power rises and the current rises', 'Real power is unchanged and the current falls', 'Real power falls and the current falls', 'Nothing changes'], hint: 'An ideal capacitor consumes no average power.', sol: 'The capacitor supplies reactive power, so the apparent power and line current fall, while $P$ stays the same.' },
  },
  s4: {
    title: 'Maximum power transfer in AC',
    intro: r`For a source with Thévenin impedance $Z_{th}=R_{th}+jX_{th}$ the load takes the most power when its impedance is the **complex conjugate**, $Z_L=Z_{th}^{*}=R_{th}-jX_{th}$. The reactances cancel, and the load resistance equals $R_{th}$. The maximum power is $P_{max}=V_{th,m}^2/(8R_{th})$ (with the peak voltage).

If the load can only be a pure resistor, the best value is $R_L=|Z_{th}|$.`,
    lab1: 'Set $R_L=R_{th}$ and $X_L=-X_{th}$ and the load power equals $P_{max}$. Every other setting gives less.',
    q1: { prompt: r`A source has peak Thévenin voltage $%V%$ and $R_{th}=%R%$. With a matched load, what is the maximum average power?`, hint: r`$P_{max}=V_m^2/(8R_{th})$`, sol: r`$P_{max}=\dfrac{(%V%)^2}{8\times %R%}$.` },
  },
};
