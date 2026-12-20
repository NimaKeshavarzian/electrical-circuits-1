// Practice questions.
//   numeric:  { t:'q', id, k, kind:'num', gen(rng) -> { vars, ans, unit, schem?, tol? } }
//   choice:   { t:'q', id, k, kind:'mc', ok: index }
// Text lives in the locale under `k`: { prompt, hint, sol, options }. %name% placeholders are filled from `vars`.
// Answers are always computed by the solver or a formula, so a "New variant" can never have a wrong key.
import { ref, computed } from 'vue';
import { rng, parseNum, fmt, sig } from '../lib/util.js';
import { t } from '../lib/i18n.js';
import { rich, ri } from '../lib/rich.js';
import { progress, markDone } from '../lib/store.js';
import SchematicView from './SchematicView.js';

let counter = 0;

export const Question = {
  name: 'Question',
  components: { SchematicView },
  props: { spec: Object },
  setup(props) {
    const spec = props.spec;
    const seed = ref(7 + (++counter * 13)), ans = ref(''), status = ref(null), showHint = ref(false), showSol = ref(false), pick = ref(null);
    const inst = computed(() => (spec.kind === 'mc' ? { vars: {}, schem: spec.schem } : spec.gen(rng(seed.value))));
    const txt = (f) => rich(t(spec.k + '.' + f, inst.value.vars));
    const done = computed(() => !!progress.done[spec.id]);
    const unit = computed(() => inst.value.unit || '');

    const check = () => {
      const a = inst.value.ans, v = parseNum(ans.value, unit.value);
      if (!Number.isFinite(v)) { status.value = { ok: false, m: 'ui.q.nan' }; return; }
      const tol = inst.value.tol ?? 0.02;
      const err = Math.abs(v - a);
      if (err <= tol * Math.abs(a) + Math.abs(a) * 1e-9) { status.value = { ok: true, m: 'ui.q.right' }; markDone(spec.id); return; }
      let m = 'ui.q.wrong';
      if (Math.abs(Math.abs(v) - Math.abs(a)) <= tol * Math.abs(a)) m = 'ui.q.sign';
      else if ([1e3, 1e-3, 1e6, 1e-6].some((r) => Math.abs(v / a - r) < r * 0.05)) m = 'ui.q.prefix';
      status.value = { ok: false, m };
    };
    const variant = () => { seed.value += 101; ans.value = ''; status.value = null; showHint.value = false; showSol.value = false; };
    const choose = (i) => { pick.value = i; showSol.value = true; if (i === spec.ok) markDone(spec.id); };
    const answerText = computed(() => (spec.kind === 'num' ? fmt(inst.value.ans, unit.value, 4) : ''));
    return { inst, txt, done, unit, ans, status, showHint, showSol, pick, check, variant, choose, answerText, t, ri, rich, spec, sig };
  },
  template: `
  <section class="question" :class="{ done: done }">
    <header><span class="chip q">{{ t('ui.question') }}</span><span class="ok" v-if="done">{{ t('ui.solved') }}</span></header>
    <div class="rich" v-html="txt('prompt')"></div>
    <div class="q-fig" v-if="inst.schem"><SchematicView :schem="inst.schem"/></div>
    <template v-if="spec.kind === 'mc'">
      <div class="opts">
        <button v-for="(o, i) in t(spec.k + '.options')" :key="i" class="opt" :class="{ right: pick !== null && i === spec.ok, wrong: pick === i && i !== spec.ok }" @click="choose(i)" v-html="ri(o)"></button>
      </div>
    </template>
    <form v-else class="answer" @submit.prevent="check">
      <input :id="'a-' + spec.id" v-model="ans" inputmode="decimal" autocomplete="off" :placeholder="t('ui.q.placeholder', { u: unit })" :aria-label="t('ui.q.answer')">
      <span class="unit">{{ unit }}</span>
      <button class="btn" type="submit">{{ t('ui.q.check') }}</button>
    </form>
    <p class="fb" :class="status && status.ok ? 'good' : 'bad'" v-if="status">{{ t(status.m) }}</p>
    <div class="q-actions">
      <button class="btn ghost" @click="showHint = !showHint">{{ t('ui.q.hint') }}</button>
      <button class="btn ghost" v-if="spec.kind === 'num'" @click="showSol = !showSol">{{ t('ui.q.solution') }}</button>
      <button class="btn ghost" v-if="spec.kind === 'num'" @click="variant">{{ t('ui.q.variant') }}</button>
    </div>
    <div class="rich hint" v-if="showHint" v-html="txt('hint')"></div>
    <div class="rich sol" v-if="showSol"><p v-if="spec.kind === 'num'"><b>{{ t('ui.q.answerIs') }} {{ answerText }}</b></p><div v-html="txt('sol')"></div></div>
  </section>`,
};
