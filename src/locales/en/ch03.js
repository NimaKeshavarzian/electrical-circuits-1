const r = String.raw;

export default {
  title: 'Circuit analysis methods',
  goal: r`Two systematic methods solve any circuit without guessing: **nodal analysis** (unknowns are node voltages, equations come from KCL) and **mesh analysis** (unknowns are loop currents, equations come from KVL). You will also see how a circuit becomes a SPICE netlist.`,
  formulas: [
    { n: 'Nodal equations', f: r`\mathbf{G}\,\mathbf{v}=\mathbf{i}` },
    { n: 'Diagonal term', f: r`G_{kk}=\text{sum of conductances at node }k` },
    { n: 'Off-diagonal term', f: r`G_{kj}=-\,(\text{conductance between nodes }k,\,j)` },
    { n: 'Right-hand side', f: r`i_k=\text{source current entering node }k` },
    { n: 'Mesh equations', f: r`\mathbf{R}\,\mathbf{i}=\mathbf{v}` },
    { n: 'Diagonal term', f: r`R_{kk}=\text{sum of resistances in mesh }k` },
    { n: 'Off-diagonal term', f: r`R_{kj}=-\,(\text{resistance shared by meshes }k,\,j)` },
    { n: 'Two unknowns (Cramer)', f: r`x_1=\dfrac{b_1a_{22}-a_{12}b_2}{a_{11}a_{22}-a_{12}a_{21}}` },
    { n: 'Supernode', f: r`\text{a voltage source between two nodes: write KCL for the pair}` },
    { n: 'Supermesh', f: r`\text{a current source shared by two meshes: write KVL around the outer loop}` },
  ],
  defs: [
    { n: 'Reference node', d: 'The node chosen as 0 V (ground). All node voltages are measured relative to it.' },
    { n: 'Node voltage', d: 'Voltage of a node with respect to the reference node.' },
    { n: 'Mesh', d: 'A loop that contains no other loop inside it. Mesh analysis applies to planar circuits.' },
    { n: 'Mesh current', d: 'A current assumed to circulate around a mesh, usually clockwise.' },
    { n: 'Supernode', d: 'Two nodes joined by a voltage source, treated together as one node for KCL.' },
    { n: 'Netlist', d: 'A text description of a circuit: one line per element, listing its nodes and value.' },
  ],
  s1: {
    title: 'Nodal analysis',
    intro: r`Nodal analysis turns a circuit into linear equations with node voltages as the unknowns.

1. Choose a reference node and call it 0 V.
2. Label the other nodes $v_1,v_2,\dots$
3. Apply KCL at each node, writing currents with Ohm's law as $(v_k-v_j)/R$.
4. Solve the equations.

For circuits with only resistors and current sources the result has a very regular form $\mathbf{G}\mathbf{v}=\mathbf{i}$. The matrix $\mathbf{G}$ is symmetric. Its diagonal holds the total conductance at each node and the off-diagonal terms are minus the conductance between two nodes.`,
    lab1: 'Two-node network. The matrix equation updates as you move the sliders and the solver confirms the node voltages.',
    note1: 'If a **voltage source** sits between two non-reference nodes, treat the two nodes as one **supernode**: write one KCL equation for the pair, and add the extra equation $v_a-v_b=V_s$.',
    q1: { prompt: r`Find the voltage at node 1 (relative to ground).`, hint: r`Write KCL at nodes 1 and 2, then solve the two equations. The dashed boxes in the lab show the pattern of the matrix.`, sol: r`Build $\mathbf{G}$ and $\mathbf{i}$ as in the lab. With two unknowns, Cramer's rule gives $v_1=\dfrac{i_1G_{22}+G_{12}\,i_2}{G_{11}G_{22}-G_{12}^2}$.` },
    q2: { prompt: r`Two voltage sources feed node A through resistors. Use nodal analysis to find $v_A$.`, hint: r`Only one unknown: KCL at A gives $\dfrac{v_A-V_1}{R_1}+\dfrac{v_A}{R_2}+\dfrac{v_A-V_2}{R_3}=0$.`, sol: r`Solve for $v_A=\dfrac{V_1/R_1+V_2/R_3}{1/R_1+1/R_2+1/R_3}$.` },
    q3: { prompt: 'A voltage source connects two nodes, neither of which is the reference. What do you use?', options: ['A supernode', 'A supermesh', 'Source superposition', 'A Norton equivalent'], hint: 'You cannot write the source current in terms of node voltages.', sol: 'The two nodes form a supernode: one KCL equation for the pair plus one constraint equation for the source.' },
  },
  s2: {
    title: 'Mesh analysis',
    intro: r`Mesh analysis uses loop currents as the unknowns and KVL for the equations.

1. Assign a clockwise current to each mesh.
2. Write KVL around each mesh. A resistor shared by two meshes sees the *difference* of the two currents.
3. Solve.

For resistors and voltage sources the equations are $\mathbf{R}\mathbf{i}=\mathbf{v}$. The diagonal holds the total resistance in each mesh, the off-diagonal terms are minus the shared resistance, and the right-hand side holds the source voltages that push current clockwise.`,
    lab1: 'Two-mesh network. The shared resistor $R_2$ carries $i_1-i_2$. The last readout is the same current found by the solver.',
    q1: { prompt: r`Mesh currents run clockwise. Find the current through $R_3$ (left to right).`, hint: r`The right mesh gives $-R_2i_1+(R_2+R_3)i_2=-V_2$. The left mesh gives $(R_1+R_2)i_1-R_2i_2=V_1$.`, sol: r`Solve the two mesh equations. $i_2$ is the current through $R_3$.` },
    q2: { prompt: 'Which law gives the equations in mesh analysis?', options: ["Kirchhoff's current law", "Kirchhoff's voltage law", "Ohm's law only", "Thévenin's theorem"], hint: 'Meshes are loops.', sol: 'KVL is applied around each mesh, and Ohm\'s law expresses each resistor voltage in terms of the mesh currents.' },
  },
  s3: {
    title: 'Checking with SPICE and building your own',
    intro: r`SPICE is the standard circuit simulator. A SPICE netlist lists each element with its two nodes and a value, then a command such as \`.op\` for a DC operating point. Open the netlist under the circuit below, copy it into LTspice, PSpice or ngspice, and the node voltages will match.

Then try building circuits yourself. The first challenge starts with a 12 V source. Add resistors and wires.`,
    lab1: 'The same two-mesh circuit, with its SPICE netlist. Node A is the centre node; node 0 is ground.',
    b1: {
      goal: r`**Challenge:** build a voltage divider with the 12 V source so that one resistor has **4 V** across it. Choose the **Resistor** tool and click the grid to place resistors, choose **Wire** and click points to connect them. Use at least two resistors.`,
      m1: 'Place two resistors in series across the source, with wires joining the source, the resistors and the ground.',
      m2: 'The largest resistor voltage is %v%. A resistor that gets one third of the source needs half the resistance of the other one.',
      ok: 'Correct: a resistor has 4 V across it. You used the divider rule $v_k=V_s R_k/(R_1+R_2)$.',
    },
    sandbox: 'A free circuit board. Build anything you like and watch the node voltages. Switch to AC to see phasors.',
  },
};
