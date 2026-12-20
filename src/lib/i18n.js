// Tiny i18n layer. All user-visible text lives in src/locales/<code>/ as nested objects and is looked up by
// dotted path, e.g. t('ch04.s2.intro'). Strings may contain %name% placeholders filled from `vars`.
//
// To add a language (e.g. Persian): copy src/locales/en to src/locales/fa, translate the strings, then register
// it in `locales` below. Missing keys fall back to English. Layout uses logical CSS properties, so setting
// `dir: 'rtl'` on a locale mirrors the page; circuit drawings and equations always stay left-to-right.
import { ref, computed } from 'vue';
import en from '../locales/en/index.js';

export const locales = { en };
export const locale = ref('en');
export const dir = computed(() => locales[locale.value].meta?.dir || 'ltr');

const get = (d, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), d);

export function has(path) {
  return get(locales[locale.value], path) != null || get(locales.en, path) != null;
}

export function t(path, vars) {
  let v = get(locales[locale.value], path) ?? get(locales.en, path);
  if (v == null) return path;
  if (vars && typeof v === 'string') v = v.replace(/%(\w+)%/g, (m, k) => (k in vars ? vars[k] : m));
  return v;
}

/** Translate if `s` is a known key, otherwise return it unchanged (for labels that may be plain math). */
export const tx = (s) => (has(s) ? t(s) : s);

export function setLocale(code) {
  if (!locales[code]) return;
  locale.value = code;
  document.documentElement.lang = code;
  document.documentElement.dir = dir.value;
}
