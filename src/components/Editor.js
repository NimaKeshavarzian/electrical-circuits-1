// Free-form circuit editor: place parts on a grid, draw wires, edit values, see node voltages live.
// Props: start (schematic, parts with lock:true cannot be moved or deleted), tools, cols, rows,
//        check(result, ckt, schem) -> { ok, msg, vars }  (msg is a locale key), qid (progress id).
import { reactive, ref, computed, watch } from 'vue';
import SchematicView from './SchematicView.js';
import { toNetlist, pins, U } from '../lib/schem.js';
import { dc, ac } from '../lib/solver.js';
import { fmt, fmtC, parseNum, sig } from '../lib/util.js';
import { t } from '../lib/i18n.js';
import { ri } from '../lib/rich.js';
import { markDone } from '../lib/store.js';

const DEF = { R: 1000, C: 1e-6, L: 1e-3, V: 5, VAC: 5, I: 1e-3 };
const PRE = { R: 'R', C: 'C', L: 'L', V: 'V', VAC: 'Vac', I: 'I', OA: 'U', GND: 'G' };
const UNIT = { R: 'Ω', C: 'F', L: 'H', V: 'V', VAC: 'V', I: 'A' };
const DIRS = [[3, 0], [0, 3], [-3, 0], [0, -3]];
const clone = (o) => JSON.parse(JSON.stringify(o));
export const ALL_TOOLS = ['select', 'wire', 'R', 'C', 'L', 'V', 'VAC', 'I', 'OA', 'GND'];

export const Editor = {
  name: 'Editor',
  components: { SchematicView },
  props: { start: Object, tools: { type: Array, default: () => ALL_TOOLS }, cols: { type: Number, default: 24 }, rows: { type: Number, default: 13 }, check: Function, qid: String },
  setup(props) {
    const s = reactive(clone(props.start || { parts: [], wires: [], nets: {} }));
    const tool = ref('select'), rot = ref(0), sel = ref(null), selW = ref(null), hov = ref(null), wip = ref(null);
    const mode = ref('dc'), freq = ref(1000), editVal = ref(''), valErr = ref(false);
    let drag = null;

    const sim = computed(() => {
      try {
        const n = toNetlist(s);
        return { ...n, r: mode.value === 'ac' ? ac(n.ckt, freq.value) : dc(n.ckt) };
      } catch (e) { return { err: e.message }; }
    });
    const errText = computed(() => (sim.value.err ? t(sim.value.err === 'noground' || sim.value.err === 'singular' ? 'ui.err.' + sim.value.err : 'ui.err.other') : ''));
    const f = (z, u) => (mode.value === 'ac' ? fmtC(z, u) : fmt(z, u));
    const tags = computed(() => {
      const { r, nodePts } = sim.value;
      return r ? [...nodePts].filter(([n]) => n !== '0').map(([n, pt]) => ({ at: pt, text: f(r.v[n], 'V') })) : [];
    });
    const tbl = computed(() => {
      const { r, ckt } = sim.value;
      return r ? ckt.elements.filter((e) => e.type !== 'K').map((e) => ({ id: e.id, v: f(r.vd[e.id], 'V'), i: f(r.i[e.id], 'A'), p: mode.value === 'dc' ? fmt(r.p[e.id], 'W') : '' })) : [];
    });
    const status = ref(null);
    watch(sim, () => {
      if (!props.check || !sim.value.r) { status.value = null; return; }
      status.value = props.check(sim.value.r, sim.value.ckt, s);
      if (status.value?.ok && props.qid) markDone(props.qid);
    }, { immediate: true });

    const selPart = computed(() => s.parts.find((p) => p.id === sel.value));
    watch(selPart, (p) => { editVal.value = p && p.value !== undefined ? String(sig(p.value, 4)) : ''; valErr.value = false; });
    const applyVal = () => {
      const p = selPart.value, v = parseNum(editVal.value, UNIT[p.type]);
      if (!Number.isFinite(v) || (['R', 'C', 'L'].includes(p.type) && v <= 0)) { valErr.value = true; return; }
      valErr.value = false; p.value = v;
    };

    const gp = (e) => {
      const m = e.currentTarget.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      return [Math.max(0, Math.min(props.cols, Math.round(q.x / U))), Math.max(0, Math.min(props.rows, Math.round(q.y / U)))];
    };
    const nextId = (type) => {
      const ids = new Set(s.parts.map((p) => p.id));
      let n = 1;
      while (ids.has(PRE[type] + n)) n++;
      return PRE[type] + n;
    };
    const mk = (type, g, id) => {
      if (type === 'GND') return { type, id, a: g };
      if (type === 'OA') return { type, id, at: g };
      const d = DIRS[rot.value];
      return { type, id, a: g, b: [g[0] + d[0], g[1] + d[1]], value: DEF[type] };
    };
    const route = (a, b, vertFirst) => (a[0] === b[0] || a[1] === b[1] ? [a, b] : vertFirst ? [a, [a[0], b[1]], b] : [a, [b[0], a[1]], b]);
    const shiftVerts = (from, to) => s.wires.forEach((w) => w.forEach((v) => { if (v[0] === from[0] && v[1] === from[1]) { v[0] = to[0]; v[1] = to[1]; } }));

    const ghost = computed(() => {
      if (!hov.value) return null;
      if (tool.value === 'wire') return wip.value ? { parts: [], wires: [route(wip.value, hov.value)], nets: {} } : null;
      if (tool.value === 'select') return null;
      return { parts: [mk(tool.value, hov.value, '')], wires: [], nets: {} };
    });

    const down = (e) => {
      const g = gp(e), tg = e.target.closest?.('[data-p],[data-w]');
      if (tool.value === 'wire') {
        if (e.button === 2) return;
        if (!wip.value) wip.value = g;
        else if (g[0] !== wip.value[0] || g[1] !== wip.value[1]) { s.wires.push(route(wip.value, g, e.shiftKey)); wip.value = g; }
        return;
      }
      if (tool.value !== 'select') { const id = nextId(tool.value); s.parts.push(mk(tool.value, g, id)); sel.value = id; selW.value = null; return; }
      if (tg?.dataset.p) {
        sel.value = tg.dataset.p; selW.value = null;
        const p = selPart.value;
        if (!p.lock) {
          const pn = Object.values(pins(p)).map((q) => [q[0], q[1]]);
          const verts = [];
          s.wires.forEach((w) => w.forEach((v) => { if (pn.some((q) => q[0] === v[0] && q[1] === v[1])) verts.push([v, v[0], v[1]]); }));
          drag = { g0: g, orig: clone(p), verts };
        }
      } else if (tg?.dataset.w !== undefined) { selW.value = +tg.dataset.w; sel.value = null; }
      else { sel.value = null; selW.value = null; }
    };
    const move = (e) => {
      const g = gp(e);
      hov.value = g;
      if (!drag) return;
      const dx = g[0] - drag.g0[0], dy = g[1] - drag.g0[1], p = selPart.value, o = drag.orig;
      for (const k of ['a', 'b', 'at']) if (o[k]) p[k] = [o[k][0] + dx, o[k][1] + dy];
      drag.verts.forEach(([v, x, y]) => { v[0] = x + dx; v[1] = y + dy; });
    };
    const up = () => { drag = null; };
    const cancel = () => { wip.value = null; };
    const pick = (x) => { tool.value = x; wip.value = null; };
    const rotate = () => {
      const p = selPart.value;
      if (p && p.b && !p.lock) {
        const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], i = DIRS.findIndex((d) => d[0] === Math.sign(dx) * 3 && d[1] === Math.sign(dy) * 3);
        const d = DIRS[(i + 1) % 4], nb = [p.a[0] + d[0], p.a[1] + d[1]];
        shiftVerts(p.b, nb); p.b = nb;
      } else rot.value = (rot.value + 1) % 4;
    };
    const del = () => {
      const p = selPart.value;
      if (p && !p.lock) { s.parts.splice(s.parts.indexOf(p), 1); sel.value = null; }
      else if (selW.value !== null) { s.wires.splice(selW.value, 1); selW.value = null; }
    };
    const reset = () => { Object.assign(s, clone(props.start || { parts: [], wires: [], nets: {} })); sel.value = null; selW.value = null; wip.value = null; };
    const clear = () => { s.parts = s.parts.filter((p) => p.lock); s.wires = (props.start?.wires || []).map(clone); sel.value = null; wip.value = null; };
    const key = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'r' || e.key === 'R') rotate();
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); del(); }
      else if (e.key === 'Escape') { wip.value = null; tool.value = 'select'; }
    };
    return { s, tool, sel, selW, mode, freq, editVal, valErr, sim, errText, tags, tbl, status, selPart, ghost, UNIT, down, move, up, cancel, pick, rotate, del, reset, clear, key, applyVal, t, ri, hov };
  },
  template: `
  <div class="editor" tabindex="0" @keydown="key">
    <div class="ed-tools" role="toolbar">
      <button v-for="x in tools" :key="x" class="tl" :class="{ on: tool === x }" @click="pick(x)">{{ t('ui.ed.' + x) }}</button>
      <span class="sp"></span>
      <button class="tl" @click="rotate">{{ t('ui.ed.rotate') }}</button>
      <button class="tl" @click="del">{{ t('ui.ed.delete') }}</button>
      <button class="tl" @click="reset">{{ t('ui.ed.reset') }}</button>
      <button class="tl" @click="clear">{{ t('ui.ed.clear') }}</button>
    </div>
    <div class="ed-mode">
      <label><input type="radio" value="dc" v-model="mode"> {{ t('ui.ed.dc') }}</label>
      <label><input type="radio" value="ac" v-model="mode"> {{ t('ui.ed.ac') }}</label>
      <label v-if="mode === 'ac'">f <input class="num" type="number" min="1" step="any" v-model.number="freq"> Hz</label>
      <span class="hint-s">{{ t('ui.ed.help') }}</span>
    </div>
    <SchematicView class="ed-canvas" :schem="s" :vb="[0, 0, cols, rows]" grid quiet :sel="sel" :selW="selW" :tags="tags" :ghost="ghost"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointerleave="hov = null" @contextmenu.prevent="cancel"/>
    <div class="ed-sel" v-if="selPart && selPart.value !== undefined">
      <label>{{ selPart.id }}: <input v-model="editVal" @change="applyVal" :disabled="selPart.lock" :class="{ bad: valErr }" :aria-label="t('ui.ed.value')"> {{ UNIT[selPart.type] }}</label>
      <span class="hint-s" v-if="valErr">{{ t('ui.ed.badValue') }}</span>
    </div>
    <p class="err" v-if="sim.err">{{ errText }}</p>
    <p class="fb" :class="status.ok ? 'good' : 'bad'" v-if="status" v-html="ri(t(status.msg, status.vars))"></p>
    <table class="mini" v-if="tbl.length"><thead><tr><th>{{ t('ui.ed.part') }}</th><th>V</th><th>I</th><th v-if="mode === 'dc'">P</th></tr></thead>
      <tbody><tr v-for="r in tbl" :key="r.id"><td>{{ r.id }}</td><td>{{ r.v }}</td><td>{{ r.i }}</td><td v-if="mode === 'dc'">{{ r.p }}</td></tr></tbody></table>
  </div>`,
};
