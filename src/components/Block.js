// Renders one lesson block: text | note | lab | q | build | sandbox
import { Lab } from './Lab.js';
import { Question } from './Question.js';
import { Editor, ALL_TOOLS } from './Editor.js';
import { t } from '../lib/i18n.js';
import { rich } from '../lib/rich.js';
import { progress } from '../lib/store.js';

export const Block = {
  name: 'Block',
  components: { Lab, Question, Editor },
  props: { b: Object },
  setup() {
    return { t, rich, progress, ALL_TOOLS };
  },
  template: `
  <div v-if="b.t === 'text'" class="rich" v-html="rich(t(b.k))"></div>
  <aside v-else-if="b.t === 'note'" :class="['note', b.kind || 'tip']"><b>{{ t('ui.note.' + (b.kind || 'tip')) }}</b><div class="rich" v-html="rich(t(b.k))"></div></aside>
  <Lab v-else-if="b.t === 'lab'" :spec="b"/>
  <Question v-else-if="b.t === 'q'" :spec="b"/>
  <section v-else-if="b.t === 'build'" class="lab build">
    <header><span class="chip q">{{ t('ui.build') }}</span><span class="ok" v-if="progress.done[b.id]">{{ t('ui.solved') }}</span><div class="rich" v-html="rich(t(b.k + '.goal'))"></div></header>
    <Editor :start="b.start" :tools="b.tools || ALL_TOOLS" :check="b.check" :qid="b.id" :cols="b.cols || 24" :rows="b.rows || 13"/>
  </section>
  <section v-else-if="b.t === 'sandbox'" class="lab build">
    <header><span class="chip">{{ t('ui.sandbox') }}</span><div class="rich" v-html="rich(t(b.k))"></div></header>
    <Editor :tools="ALL_TOOLS"/>
  </section>`,
};
