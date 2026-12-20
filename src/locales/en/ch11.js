const r = String.raw;

export default {
  title: 'Magnetic coupling',
  goal: r`When the magnetic field of one coil passes through another, the coils are **coupled**: a changing current in one induces a voltage in the other. This is how transformers work. You will see the equations, the ideal transformer, and the T-equivalent circuit.`,
  formulas: [
    { n: 'Coupled coil equations', f: r`v_1=L_1\dfrac{di_1}{dt}+M\dfrac{di_2}{dt},\ \ v_2=M\dfrac{di_1}{dt}+L_2\dfrac{di_2}{dt}` },
    { n: 'Mutual inductance', f: r`M=k\sqrt{L_1L_2},\quad 0\le k\le1` },
    { n: 'Phasor form', f: r`\mathbf V_1=j\omega L_1\mathbf I_1+j\omega M\mathbf I_2` },
    { n: 'Open-circuit secondary', f: r`\mathbf V_2=j\omega M\,\mathbf I_1` },
    { n: 'Reflected impedance', f: r`Z_{refl}=\dfrac{(\omega M)^2}{Z_{22}},\ \ Z_{22}=R_L+j\omega L_2` },
    { n: 'Ideal transformer voltages', f: r`\dfrac{v_2}{v_1}=\dfrac{N_2}{N_1}=n` },
    { n: 'Ideal transformer currents', f: r`\dfrac{i_2}{i_1}=-\dfrac1n` },
    { n: 'Impedance seen at the primary', f: r`Z_{in}=\dfrac{Z_L}{n^2}` },
    { n: 'Power balance (ideal)', f: r`v_1i_1+v_2i_2=0` },
    { n: 'Matching', f: r`n=\sqrt{R_L/R_s}` },
    { n: 'T-equivalent', f: r`L_a=L_1-M,\ \ L_b=L_2-M,\ \ L_c=M` },
  ],
  defs: [
    { n: 'Mutual inductance $M$', d: 'The voltage induced in one coil per unit rate of change of current in the other, in henries.' },
    { n: 'Coupling coefficient $k$', d: 'How much of the flux of one coil links the other: $0$ means none, $1$ means perfect coupling.' },
    { n: 'Dot convention', d: 'Current entering the dotted end of one coil induces a voltage that is positive at the dotted end of the other.' },
    { n: 'Ideal transformer', d: 'A transformer with $k=1$ and infinite inductances. It only scales voltage and current by the turns ratio.' },
    { n: 'Turns ratio $n$', d: '$N_2/N_1$. A step-up transformer has $n>1$.' },
    { n: 'Reflected impedance', d: 'The effect of the secondary circuit as seen from the primary side.' },
  ],
  s1: {
    title: 'Mutual inductance',
    intro: r`Two coils share some flux. Each coil has its own self-inductance, and a changing current in one adds a voltage $M\,di/dt$ to the other:

$$v_1=L_1\frac{di_1}{dt}+M\frac{di_2}{dt},\qquad v_2=M\frac{di_1}{dt}+L_2\frac{di_2}{dt}.$$

The mutual inductance is limited by $M\le\sqrt{L_1L_2}$, written $M=k\sqrt{L_1L_2}$. In phasor form $\mathbf V_1=j\omega L_1\mathbf I_1+j\omega M\mathbf I_2$ and so on, and the secondary load appears at the primary as a **reflected impedance** $(\omega M)^2/(R_L+j\omega L_2)$.`,
    lab1: 'Source, coil pair and a resistive load. Set $k=0$ and the secondary gets nothing, with a primary impedance of just $j\\omega L_1$.',
    note1: 'The sign of the $M$ terms depends on where the **dots** are placed. In this lab the dotted ends are both at the top.',
    q1: { prompt: r`Two coils have $L_1=%L1%$ and $L_2=%L2%$ and a coupling of $k=%k%$. Find $M$.`, hint: r`$M=k\sqrt{L_1L_2}$`, sol: r`$M=%k%\sqrt{%L1%\times %L2%}$.` },
    q2: { prompt: r`Two coils with $L_1=%L1%$ and $L_2=%L2%$ have a mutual inductance of $%M%$. Find the coupling coefficient $k$.`, hint: r`$k=M/\sqrt{L_1L_2}$`, sol: r`$k=\dfrac{%M%}{\sqrt{%L1%\times %L2%}}$.` },
    q3: { prompt: r`A current with peak value $%I%$ at $%f%$ flows in the primary. The secondary is open. Find the peak voltage induced in the secondary, with $M=%M%$.`, hint: r`$|V_2|=\omega M|I_1|$`, sol: r`$|V_2|=2\pi\times %f%\times %M%\times %I%$.` },
  },
  s2: {
    title: 'The ideal transformer',
    intro: r`Let $k\to1$ and $L_1,L_2\to\infty$ with $L_2/L_1=n^2$. The result is the **ideal transformer**:

$$\frac{v_2}{v_1}=n=\frac{N_2}{N_1},\qquad \frac{i_2}{i_1}=-\frac1n.$$

It loses no power, since $v_1i_1+v_2i_2=0$. A load $Z_L$ on the secondary looks like $Z_L/n^2$ from the primary. This lets a transformer **match** a load to a source: for maximum power set $Z_L/n^2=R_s$.`,
    lab1: 'Ideal transformer at 1 kHz. The voltage ratio is $n$ and the current ratio is $1/n$. The input and output power are equal.',
    q1: { prompt: r`An ideal transformer has $n=N_2/N_1=%n%$. The primary voltage is $%V%$. What is the secondary voltage?`, hint: r`$V_2=nV_1$`, sol: r`$V_2=%n%\times %V%$.` },
    q2: { prompt: r`A load of $%R%$ is connected to the secondary of an ideal transformer with $n=%n%$. What resistance does the primary see?`, hint: r`$Z_{in}=Z_L/n^2$`, sol: r`$Z_{in}=%R%/%n%^2$.` },
    q3: { prompt: r`A source with $R_s=%Rs%$ must drive a load of $%RL%$ with maximum power. What turns ratio $n=N_2/N_1$ is needed?`, hint: r`Set $R_L/n^2=R_s$.`, sol: r`$n=\sqrt{R_L/R_s}$.` },
    q4: { prompt: 'What does an ideal transformer do with a constant DC voltage on its primary?', options: ['Steps it up by $n$', 'Steps it down by $n$', 'Passes it unchanged', 'Gives zero on the secondary'], hint: r`Induction needs $di/dt\neq0$.`, sol: 'A constant current gives no changing flux, so nothing is induced.' },
  },
  s3: {
    title: 'T-equivalent circuit',
    intro: r`Two coupled coils that share a common terminal can be replaced by three inductors with **no** coupling:

$$L_a=L_1-M,\qquad L_b=L_2-M,\qquad L_c=M.$$

The equivalent has no mutual terms, so you can use any of the earlier methods. When $M>L_1$ (or $L_2$) one of the inductors is negative. That is fine mathematically, even though no physical inductor behaves that way.`,
    lab1: 'Switch between the coupled coils and the T-equivalent. The load current is the same in both.',
    opt: { coupled: 'Coupled coils', T: 'T-equivalent' },
    q1: { prompt: r`Coils with $L_1=%L1%$ and $M=%M%$ are replaced by a T-equivalent. What is $L_a$?`, hint: r`$L_a=L_1-M$`, sol: r`$L_a=%L1%-%M%$.` },
  },
};
