// Application shell: start slide and the three-column lesson page (chapters | lesson | formula summary).
// Routing uses a plain hash: no hash = start slide, #ch04 = lesson page at chapter 4.
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import chapters from '../content/index.js';
import { Block } from './Block.js';
import { t } from '../lib/i18n.js';
import { rich, ri, math } from '../lib/rich.js';
import { progress, setLast } from '../lib/store.js';

const qIds = (c) => c.sections.flatMap((s) => s.blocks).filter((b) => b.t === 'q' || b.t === 'build').map((b) => b.id);

export default {
  name: 'App',
  components: { Block },
  setup() {
    const route = ref(location.hash.slice(1));
    const left = ref(false), right = ref(false), active = ref(''), main = ref(null);
    const tab = ref('f'), fq = ref(''), allScope = ref(false);
    addEventListener('hashchange', () => { route.value = location.hash.slice(1); left.value = right.value = false; });

    const ch = computed(() => chapters.find((c) => c.id === route.value));
    const idx = computed(() => chapters.indexOf(ch.value));
    watch(ch, (c) => {
      if (!c) return;
      setLast(c.id);
      active.value = c.sections[0].id;
      nextTick(() => main.value && (main.value.scrollTop = 0));
    }, { immediate: true });

    const pct = (c) => {
      const ids = qIds(c);
      return ids.length ? Math.round((100 * ids.filter((i) => progress.done[i]).length) / ids.length) : 0;
    };
    const secEl = (s) => document.getElementById(ch.value.id + '-' + s.id);
    const goto = (s) => { secEl(s)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); left.value = false; };
    let ticking = false;
    const onScroll = () => {
      if (ticking || !ch.value) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        let cur = ch.value.sections[0].id;
        for (const s of ch.value.sections) if (secEl(s) && secEl(s).getBoundingClientRect().top <= 150) cur = s.id;
        active.value = cur;
      });
    };

    const groups = computed(() => {
      if (!ch.value) return [];
      const q = fq.value.trim().toLowerCase(), key = tab.value === 'f' ? 'formulas' : 'defs';
      const list = allScope.value ? chapters.slice(0, idx.value + 1) : [ch.value];
      return list
        .map((c) => ({
          id: c.id,
          title: `${chapters.indexOf(c) + 1}. ${t(c.id + '.title')}`,
          items: (t(c.id + '.' + key) || []).filter((x) => !q || (x.n + ' ' + (x.f || x.d)).toLowerCase().includes(q)),
        }))
        .filter((g) => g.items.length);
    });
    const total = computed(() => {
      const ids = chapters.flatMap(qIds);
      return { done: ids.filter((i) => progress.done[i]).length, all: ids.length };
    });
    onMounted(() => main.value && main.value.focus?.());
    return { chapters, ch, idx, left, right, active, main, tab, fq, allScope, groups, pct, goto, onScroll, progress, total, t, rich, ri, math };
  },
  template: `
  <section v-if="!ch" class="landing">
    <div class="land-inner">
      <p class="eyebrow">{{ t('ui.course') }}</p>
      <h1>{{ t('ui.title') }}</h1>
      <p class="sub">{{ t('ui.subtitle') }}</p>
      <a class="btn big" :href="'#' + progress.last">{{ t('ui.start') }}</a>
    </div>
    <svg class="land-art" viewBox="0 0 900 90" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <path d="M0 60H180l10 -22l14 44l14 -44l14 44l14 -44l14 44l10 -22H420M420 60h60M480 40v40M492 40v40M492 60H640a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0H900"/>
    </svg>
  </section>
  <div v-else class="lesson" :class="{ 'l-open': left, 'r-open': right }">
    <header class="topbar">
      <button class="btn ghost" @click="left = !left; right = false">{{ t('ui.chapters') }}</button>
      <span class="brand">{{ t('ui.short') }}</span>
      <button class="btn ghost" @click="right = !right; left = false">{{ t('ui.summary') }}</button>
    </header>
    <aside class="left" :aria-label="t('ui.chapters')">
      <a class="home" href="#">{{ t('ui.title') }}</a>
      <p class="prog">{{ t('ui.progress', { d: total.done, n: total.all }) }}</p>
      <nav><ol>
        <li v-for="(c, i) in chapters" :key="c.id">
          <a :href="'#' + c.id" :class="{ on: c.id === ch.id }"><span class="no">{{ i + 1 }}</span><span class="nt">{{ t(c.id + '.title') }}</span><span class="bar"><i :style="{ width: pct(c) + '%' }"></i></span></a>
          <ul v-if="c.id === ch.id"><li v-for="s in c.sections" :key="s.id"><button :class="{ on: active === s.id }" @click="goto(s)">{{ t(c.id + '.' + s.id + '.title') }}</button></li></ul>
        </li>
      </ol></nav>
    </aside>
    <main ref="main" tabindex="-1" @scroll.passive="onScroll">
      <article class="chapter" :key="ch.id">
        <header class="ch-head">
          <div class="eyebrow">{{ t('ui.chapter') }} {{ idx + 1 }}</div>
          <h1>{{ t(ch.id + '.title') }}</h1>
          <div class="rich goal" v-html="rich(t(ch.id + '.goal'))"></div>
        </header>
        <section v-for="sec in ch.sections" :id="ch.id + '-' + sec.id" :key="sec.id" class="sec">
          <h2>{{ t(ch.id + '.' + sec.id + '.title') }}</h2>
          <Block v-for="(b, i) in sec.blocks" :key="ch.id + sec.id + i" :b="b"/>
        </section>
        <footer class="ch-nav">
          <a v-if="idx > 0" class="btn ghost" :href="'#' + chapters[idx - 1].id">← {{ t(chapters[idx - 1].id + '.title') }}</a><span v-else></span>
          <a v-if="idx < chapters.length - 1" class="btn" :href="'#' + chapters[idx + 1].id">{{ t(chapters[idx + 1].id + '.title') }} →</a>
        </footer>
      </article>
    </main>
    <aside class="right" :aria-label="t('ui.summary')">
      <div class="rp-head">
        <h3>{{ t('ui.summary') }}</h3>
        <div class="seg"><button :class="{ on: tab === 'f' }" @click="tab = 'f'">{{ t('ui.formulas') }}</button><button :class="{ on: tab === 'd' }" @click="tab = 'd'">{{ t('ui.defs') }}</button></div>
        <input type="search" id="fsearch" v-model="fq" :placeholder="t('ui.search')" :aria-label="t('ui.search')">
        <label class="scope"><input type="checkbox" id="fscope" v-model="allScope"> {{ t('ui.scopeAll') }}</label>
      </div>
      <div class="rp-body">
        <section v-for="g in groups" :key="g.id">
          <h4 v-if="allScope">{{ g.title }}</h4>
          <template v-if="tab === 'f'"><div class="fm" v-for="x in g.items" :key="x.n"><div class="fn" v-html="ri(x.n)"></div><div class="ff" dir="ltr" v-html="math(x.f)"></div></div></template>
          <template v-else><dl class="df" v-for="x in g.items" :key="x.n"><dt v-html="ri(x.n)"></dt><dd v-html="ri(x.d)"></dd></dl></template>
        </section>
        <p class="empty" v-if="!groups.length">{{ t('ui.noMatch') }}</p>
      </div>
    </aside>
    <div class="scrim" @click="left = right = false"></div>
  </div>`,
};
