// Draws a schematic (see lib/schem.js) as SVG. Used read-only in lessons and as the canvas of the editor.
// Props: schem, ro {partId: [lines]}, tags [{at, text}], sel (part id), selW (wire index), vb [x0,y0,x1,y1] in grid
// units, grid (dots), ghost (schematic drawn translucent), quiet (hide net names).
import { computed, reactive } from 'vue';
import { pins, bounds, onSeg, U, TWO } from '../lib/schem.js';
import { fmt } from '../lib/util.js';

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const UNIT = { R: 'Ω', C: 'F', L: 'H', V: 'V', VAC: 'V', I: 'A' };

export function valText(p) {
  if (p.hide) return '';
  if (p.label != null) return p.label;
  if (p.type === 'VAC') return `${fmt(p.value, 'V')}∠${p.ph || 0}°`;
  if (p.type === 'SW') return 't = ' + fmt(p.t0 ?? 0, 's');
  return UNIT[p.type] ? fmt(p.value, UNIT[p.type]) : '';
}

const tx = (x, y, s, cls = '', anchor = 'middle', rot = 0) =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${esc(s)}</text>`;

// Symbol drawn along the +x axis from 0 to len; c is the centre. `ang` lets signs stay upright.
function body(p, c, len, ang) {
  // The vertical symbol is the base. A horizontal part is that symbol rotated by 90 degrees, signs included,
  // while vertical parts keep their signs upright.
  const rad = (ang * Math.PI) / 180, horiz = Math.abs(Math.sin(rad)) <= 0.5;
  const gr = horiz ? (Math.cos(rad) > 0 ? -90 - ang : 90 - ang) : -ang;
  const sg = (s, x) => `<text x="${x}" y="5" class="sg" text-anchor="middle"${gr ? ` transform="rotate(${gr} ${x} 0)"` : ''}>${esc(s)}</text>`;
  const lead = (r) => `<path d="M0 0H${c - r}M${c + r} 0H${len}"/>`;
  const circle = `<circle class="fl" cx="${c}" cy="0" r="14"/>`;
  const diamond = `<path class="fl" d="M${c - 16} 0L${c} -16L${c + 16} 0L${c} 16Z"/>`;
  const arrow = `<path d="M${c - 8} 0H${c + 8}M${c + 3} -4L${c + 8} 0L${c + 3} 4"/>`;
  switch (p.type) {
    case 'R': return `<path d="M0 0H${c - 20}l5 -8l6 16l6 -16l6 16l6 -16l6 16l5 -8H${len}"/>`;
    case 'C': return `<path d="M0 0H${c - 4}M${c + 4} 0H${len}M${c - 4} -12V12M${c + 4} -12V12"/>`;
    case 'L': return `<path d="M0 0H${c - 20}a5 5 0 0 1 10 0a5 5 0 0 1 10 0a5 5 0 0 1 10 0a5 5 0 0 1 10 0H${len}"/>`;
    case 'V': return lead(14) + circle + sg('+', c - 7) + sg('−', c + 7);
    case 'VAC': return lead(14) + circle + `<path d="M${c - 8} 0q4 -9 8 0t8 0"/>` + tx(c - 21, -6, '+', 'sg', 'middle', -ang);
    case 'I': return lead(14) + circle + arrow;
    case 'SW': return `<path d="M0 0H${c - 12}M${c + 12} 0H${len}M${c - 12} 0L${c + 9} -13"/><circle class="dot" cx="${c - 12}" cy="0" r="2.5"/><circle class="dot" cx="${c + 12}" cy="0" r="2.5"/>`;
    case 'E': case 'H': return lead(16) + diamond + sg('+', c - 7) + sg('−', c + 7);
    case 'G': case 'F': return lead(16) + diamond + arrow;
  }
  return '';
}

function twoSvg(p, o) {
  const [x1, y1] = [p.a[0] * U, p.a[1] * U], [x2, y2] = [p.b[0] * U, p.b[1] * U];
  const len = Math.hypot(x2 - x1, y2 - y1), ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, vert = Math.abs(Math.sin((ang * Math.PI) / 180)) > 0.5;
  const names = [p.id.replace(/^[A-Z]+_/, ''), valText(p)].filter(Boolean);
  const ro = (o.ro && o.ro[p.id]) || [];
  let lab = '', nm = '';
  const [dx, dy] = (o.off && o.off[p.id]) || [0, 0], n = names.length, wd = Math.max(0, ...names.map((q) => q.length)) * 7.4 + 8;
  if (vert) {
    names.forEach((s, i) => (nm += tx(cx + 22, cy - (n - 1) * 6.5 + i * 13 + 4, s, i ? 'val' : 'id', 'start')));
    nm = `<rect class="lh" x="${cx + 18}" y="${cy - (n - 1) * 6.5 - 9}" width="${wd}" height="${n * 13 + 2}"/>` + nm;
    ro.forEach((s, i) => (lab += tx(cx - 22, cy - (ro.length - 1) * 6.5 + i * 13 + 4, s, 'ro', 'end')));
  } else {
    names.forEach((s, i) => (nm += tx(cx, cy - 22 - (n - 1 - i) * 13, s, i ? 'val' : 'id')));
    nm = `<rect class="lh" x="${cx - wd / 2}" y="${cy - 32 - (n - 1) * 13}" width="${wd}" height="${n * 13 + 2}"/>` + nm;
    ro.forEach((s, i) => (lab += tx(cx, cy + 32 + i * 13, s, 'ro')));
  }
  if (n) lab = `<g class="lbl" data-lbl="${p.id}" transform="translate(${dx} ${dy})">${nm}</g>` + lab;
  return `<g class="part${o.sel === p.id ? ' sel' : ''}" data-p="${p.id}"><g transform="translate(${x1} ${y1}) rotate(${ang})">${body(p, len / 2, len, ang)}</g><line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${lab}</g>`;
}

function otherSvg(p, o) {
  const sel = o.sel === p.id ? ' sel' : '';
  const [x, y] = (p.at || p.a).map((v) => v * U);
  if (p.type === 'GND') return `<g class="part${sel}" data-p="${p.id}" transform="translate(${x} ${y})"><path d="M0 0V8M-12 8H12M-8 13H8M-4 18H4"/><rect class="hit" x="-14" y="0" width="28" height="20"/></g>`;
  if (p.type === 'OA') {
    const s = p.flip ? -1 : 1, ro = (o.ro && o.ro[p.id]) || [];
    const lines = [tx(x - 44, y - 46, p.id, 'id'), ...ro.map((r, i) => tx(x - 44, y + 56 + i * 13, r, 'ro'))].join('');
    return `<g class="part${sel}" data-p="${p.id}"><polygon class="fl" points="${x - 80},${y - 40} ${x - 80},${y + 40} ${x},${y}"/>${tx(x - 70, y - 20 * s + 4, '−', 'sg')}${tx(x - 70, y + 20 * s + 4, '+', 'sg')}<polygon class="hit" points="${x - 80},${y - 40} ${x - 80},${y + 40} ${x},${y}"/>${lines}</g>`;
  }
  if (p.type === 'XF') {
    const coil = (cx, sweep) => `<path d="M${cx} ${y}V${y + 20}${`a5 5 0 0 ${sweep} 0 10`.repeat(4)}V${y + 80}"/>`;
    const core = p.ideal ? `<path d="M${x + 27} ${y + 16}V${y + 64}M${x + 33} ${y + 16}V${y + 64}"/>` : '';
    const cap = p.ideal ? `1 : ${p.ratio}` : `k = ${p.k}`;
    const ro = (o.ro && o.ro[p.id]) || [];
    return `<g class="part${sel}" data-p="${p.id}">${coil(x, 1)}${coil(x + 60, 0)}${core}<circle class="dot" cx="${x + 10}" cy="${y + 14}" r="2.5"/><circle class="dot" cx="${x + 50}" cy="${y + 14}" r="2.5"/>${tx(x + 30, y - 8, p.id, 'id')}${tx(x + 30, y + 98, cap, 'val')}${ro.map((r, i) => tx(x + 30, y + 112 + i * 13, r, 'ro')).join('')}<rect class="hit" x="${x - 6}" y="${y}" width="72" height="80"/></g>`;
  }
  return '';
}

const partSvg = (p, o) => (TWO.has(p.type) ? twoSvg(p, o) : otherSvg(p, o));

function junctionDots(s) {
  const cnt = new Map(), segs = [], ends = [];
  const add = (pt) => cnt.set(pt + '', (cnt.get(pt + '') || 0) + 1);
  (s.wires || []).forEach((w) => {
    ends.push(w[0], w[w.length - 1]);
    for (let i = 1; i < w.length; i++) { segs.push([w[i - 1], w[i]]); add(w[i - 1]); add(w[i]); }
  });
  s.parts.forEach((p) => Object.values(pins(p)).forEach((pt) => { add(pt); ends.push(pt); }));
  const out = new Map();
  cnt.forEach((n, k) => { if (n >= 3) out.set(k, k.split(',').map(Number)); });
  ends.forEach((q) => segs.forEach(([a, b]) => {
    if (onSeg(a, b, q) && (q[0] !== a[0] || q[1] !== a[1]) && (q[0] !== b[0] || q[1] !== b[1])) out.set(q + '', q);
  }));
  return [...out.values()].map(([x, y]) => `<circle class="dot" cx="${x * U}" cy="${y * U}" r="3.2"/>`).join('');
}

function draw(s, o) {
  const wires = (s.wires || [])
    .map((w, i) => {
      const pts = w.map((p) => p[0] * U + ',' + p[1] * U).join(' ');
      return `<g class="wire${o.selW === i ? ' sel' : ''}"><polyline points="${pts}"/><polyline class="hit" data-w="${i}" points="${pts}"/></g>`;
    })
    .join('');
  const tagged = new Set((o.tags || []).filter((t) => t.name).map((t) => t.name));
  const nets = Object.entries(s.nets || {})
    .filter(([n]) => n[0] !== '_')
    .map(([n, [x, y]]) => `<circle class="net" cx="${x * U}" cy="${y * U}" r="3.5"/>` + (o.quiet || tagged.has(n) ? '' : tx(x * U + 6, y * U - 7, n, 'nn', 'start')))
    .join('');
  return wires + junctionDots(s) + s.parts.map((p) => partSvg(p, o)).join('') + nets;
}

const tagSvg = (t) => {
  const x = t.at[0] * U + 6, y = t.at[1] * U - 16, w = t.text.length * 6.6 + 10;
  return `<g class="tag"><rect x="${x}" y="${y - 11}" width="${w}" height="17" rx="4"/>${tx(x + 5, y + 1, t.text, '', 'start')}</g>`;
};

export default {
  name: 'SchematicView',
  props: { schem: Object, ro: Object, tags: Array, sel: String, selW: Number, vb: Array, grid: Boolean, ghost: Object, quiet: Boolean },
  setup(props) {
    const box = computed(() => props.vb || bounds(props.schem));
    const viewBox = computed(() => { const [a, b, c, d] = box.value; return `${a * U} ${b * U} ${(c - a) * U} ${(d - b) * U}`; });
    const style = computed(() => { const [a, , c] = box.value; return `max-width:${Math.round((c - a) * U * 1.3)}px`; });
    const inner = computed(() => {
      const [x0, y0, x1, y1] = box.value;
      let g = '';
      if (props.grid) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) g += `<circle class="gd" cx="${x * U}" cy="${y * U}" r="1.1"/>`;
      const o = { ro: props.ro, sel: props.sel, selW: props.selW, tags: props.tags, quiet: props.quiet, off };
      const gh = props.ghost ? `<g opacity="0.45" pointer-events="none">${draw(props.ghost, {})}</g>` : '';
      return g + draw(props.schem, o) + gh + (props.tags || []).map(tagSvg).join('');
    });
    // Element names can be dragged to a better spot; offsets (in drawing units) are kept per part id.
    const off = reactive({});
    const down = (e) => {
      const g = e.target.closest && e.target.closest('[data-lbl]');
      if (!g) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const k = e.currentTarget.getScreenCTM()?.a || 1, id = g.dataset.lbl, o0 = off[id] || [0, 0], sx = e.clientX, sy = e.clientY;
      const mv = (ev) => { off[id] = [o0[0] + (ev.clientX - sx) / k, o0[1] + (ev.clientY - sy) / k]; };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
    const reset = (e) => { const g = e.target.closest && e.target.closest('[data-lbl]'); if (g) delete off[g.dataset.lbl]; };
    return { viewBox, style, inner, down, reset };
  },
  template: `<svg class="schem" dir="ltr" :viewBox="viewBox" :style="style" v-html="inner" @pointerdown.capture="down" @dblclick="reset"></svg>`,
};
