// Learner progress, kept in localStorage (per browser). Safe if storage is unavailable.
import { reactive } from 'vue';

const KEY = 'circuits-lab.progress.v1';
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const saved = load();

export const progress = reactive({ done: saved.done || {}, last: saved.last || 'ch01' });

const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ done: progress.done, last: progress.last })); } catch { /* ignore */ }
};

export function markDone(id) {
  if (!progress.done[id]) { progress.done[id] = true; save(); }
}
export function setLast(id) {
  progress.last = id;
  save();
}
export function resetProgress() {
  progress.done = {};
  save();
}
