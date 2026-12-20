// Interactive lab block: sliders -> build a schematic -> simulate -> show circuit, readouts, plots.
//
// spec = {
//   cap,                         locale key of the caption
//   params: [{k, l, min, max, v, u, log?, step?, type?:'select'|'check', opts?:[[value, labelKey]]}],
//   build(p) -> schematic        (optional: labs without a circuit just plot)
//   sim: {type:'dc'} | {type:'ac', f:(p)=>Hz} | {type:'tran', tstop:(p)=>s, steps?}
//   show: {n:true|[nets], i:[ids], v:[ids], p:[ids]}   automatic annotations on the drawing
//   out(result, p, {ckt, schem}) -> { readouts:[{l, v, u, c?, txt?}], plots:[...], phasors:[{...}], text, ro, nodes }
//   spice: true                  offer the SPICE netlist of the circuit
// }
import { reactive, computed, ref } from 'vue';
import { toNetlist, toSpice } from '../lib/schem.js';
import { dc, ac, tran } from '../lib/solver.js';
import { fmt, fmtC, sig } from '../lib/util.js';
import { t, has, tx } from '../lib/i18n.js';
import { rich, math } from '../lib/rich.js';
import SchematicView from './SchematicView.js';
import { Plot, PhasorPlot } from './Plot.js';

const arrow = (p) => {
  const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1];
  return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? '→' : '←') : dy > 0 ? '↓' : '↑';
};

/** Node-voltage tags and per-part readouts for a DC or AC result. */
export function annot(r, show = {}, schem, type = 'dc') {
  const tags = [], ro = {};
  if (!r || !schem || type === 'tran') return { tags, ro };
  const f = (z, u) => (type === 'ac' ? fmtC(z, u) : fmt(z, u));
  const part = (id) => schem.parts.find((p) => p.id === id);
  if (show.n) {
    const names = show.n === true ? Object.keys(schem.nets || {}) : show.n;
    names.forEach((n) => { if (n[0] !== '_' && schem.nets[n] && r.v[n] !== undefined) tags.push({ at: schem.nets[n], name: n, text: `${n} = ${f(r.v[n], 'V')}` }); });
  }
  (show.i || []).forEach((id) => (ro[id] ??= []).push(`${arrow(part(id))} ${f(r.i[id], 'A')}`));
  (show.v || []).forEach((id) => (ro[id] ??= []).push(`V = ${f(r.vd[id], 'V')}`));
  (show.p || []).forEach((id) => (ro[id] ??= []).push(`P = ${fmt(r.p[id], 'W')}`));
  return { tags, ro };
}

export const Lab = {
  name: 'Lab',
  components: { SchematicView, Plot, PhasorPlot },
  props: { spec: Object },
  setup(props) {
    const spec = props.spec;
    const p = reactive(Object.fromEntries((spec.params || []).map((q) => [q.k, q.v])));
    const sim = spec.sim || { type: 'dc' };
    const res = computed(() => {
      try {
        const schem = spec.build ? spec.build(p) : null;
        let ckt = null, r = null;
        if (schem && !schem.noSim) {
          ckt = toNetlist(schem).ckt;
          if (sim.type === 'dc') r = dc(ckt);
          else if (sim.type === 'ac') r = ac(ckt, sim.f(p));
          else r = tran(ckt, { tstop: sim.tstop(p), steps: sim.steps || 1500 });
        }
        const o = spec.out ? spec.out(r, p, { ckt, schem }) : null;
        const a = annot(r, spec.show, schem, sim.type);
        if (!schem) return { o, tags: [], ro: {} };
        const tags = [...a.tags];
        Object.entries(o?.nodes || {}).forEach(([n, text]) => schem.nets[n] && tags.push({ at: schem.nets[n], name: n, text }));
        return { schem, ckt, o, tags, ro: { ...a.ro, ...(o?.ro || {}) } };
      } catch (e) {
        return { err: e.message };
      }
    });
    const errText = computed(() => (has('ui.err.' + res.value.err) ? t('ui.err.' + res.value.err) : t('ui.err.other')));
    const sv = (q) => (q.log ? Math.round((1000 * Math.log(p[q.k] / q.min)) / Math.log(q.max / q.min)) : p[q.k]);
    const setv = (q, raw) => { raw = +raw; p[q.k] = q.log ? sig(q.min * (q.max / q.min) ** (raw / 1000), 3) : raw; };
    const val = (x) => (x.txt != null ? tx(String(x.txt)) : !Number.isFinite(x.c ? x.c.re : x.v) ? '—' : x.c ? fmtC(x.c, x.u) : fmt(x.v, x.u));
    const spiceOpen = ref(false), copied = ref(false);
    const netlist = computed(() => {
      if (!spiceOpen.value || !res.value.ckt) return '';
      return toSpice(res.value.ckt, { type: sim.type, f: sim.f?.(p), tstop: sim.tstop?.(p) });
    });
    const copy = async () => {
      try { await navigator.clipboard.writeText(netlist.value); copied.value = true; setTimeout(() => (copied.value = false), 1500); } catch { /* clipboard blocked */ }
    };
    return { p, res, errText, sv, setv, val, spiceOpen, netlist, copy, copied, t, tx, rich, math, fmt };
  },
  template: `
  <section class="lab">
    <header v-if="spec.cap"><span class="chip">{{ t('ui.lab') }}</span><div class="rich" v-html="rich(t(spec.cap))"></div></header>
    <div class="lab-view" v-if="res.schem"><SchematicView :schem="res.schem" :ro="res.ro" :tags="res.tags"/></div>
    <div class="ctl" v-if="spec.params && spec.params.length">
      <label v-for="q in spec.params" :key="q.k" :class="{ sel: q.type === 'select' }">
        <span class="ql" v-html="math(q.l || '')"></span>
        <select v-if="q.type === 'select'" v-model="p[q.k]"><option v-for="o in q.opts" :value="o[0]">{{ tx(o[1]) }}</option></select>
        <input v-else-if="q.type === 'check'" type="checkbox" v-model="p[q.k]">
        <template v-else>
          <input type="range" :min="q.log ? 0 : q.min" :max="q.log ? 1000 : q.max" :step="q.log ? 1 : (q.step || (q.max - q.min) / 200)" :value="sv(q)" @input="setv(q, $event.target.value)">
          <output>{{ fmt(p[q.k], q.u || '') }}</output>
        </template>
      </label>
    </div>
    <p class="err" v-if="res.err">{{ errText }}</p>
    <template v-if="res.o">
      <div class="outs" v-if="res.o.readouts"><div class="ro-item" v-for="x in res.o.readouts"><span v-html="math(x.l)"></span><b>{{ val(x) }}</b></div></div>
      <div class="rich eqs" v-if="res.o.text" v-html="rich(res.o.text)"></div>
      <div class="plots"><Plot v-for="(pl, i) in res.o.plots || []" :key="i" :p="pl"/><PhasorPlot v-for="(ph, i) in res.o.phasors || []" :key="'ph' + i" :items="ph.items" :unit="ph.unit" :title="ph.title"/></div>
    </template>
    <details v-if="spec.spice && res.ckt" @toggle="spiceOpen = $event.target.open">
      <summary>{{ t('ui.spice') }}</summary>
      <pre dir="ltr">{{ netlist }}</pre>
      <button class="btn small" @click="copy">{{ copied ? t('ui.copied') : t('ui.copy') }}</button>
    </details>
  </section>`,
};
