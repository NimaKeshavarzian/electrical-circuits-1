// Line plots and phasor diagrams drawn as SVG.
// Plot  p = { title, xl, xu, yl, yu, logx, xr, yr, h, series:[{n, x, y, u?, dash?, c?}], marks:[{x,label}], arrows:[{x,h,label}] }
//   c is a colour slot 1-4. xu / yu are units; axis numbers get an SI prefix automatically.
// PhasorPlot  items = [{n, re, im, from?:[re,im], c?}], unit
import { computed, ref } from 'vue';
import { fmt, prefixOf, sig } from '../lib/util.js';

let uid = 0;
const nice = (x) => {
  const e = Math.floor(Math.log10(x)), f = x / 10 ** e;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * 10 ** e;
};
function ticks(lo, hi, n = 5) {
  const st = nice((hi - lo) / n), out = [];
  for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-9; v += st) out.push(Math.abs(v) < st * 1e-9 ? 0 : sig(v, 12));
  return out;
}
const finite = (a) => a.filter((v) => Number.isFinite(v));
const range = (a) => [Math.min(...a), Math.max(...a)];

export const Plot = {
  name: 'Plot',
  props: { p: Object },
  setup(props) {
    const id = ++uid, hov = ref(null);
    const g = computed(() => {
      const p = props.p, W = 640, H = p.h || 250, ml = 60, mr = 14, mt = 12, mb = 42, pw = W - ml - mr, ph = H - mt - mb;
      const S = p.series;
      let [x0, x1] = p.xr || range(finite(S.flatMap((s) => [...s.x])));
      let [y0, y1] = p.yr || range(finite(S.flatMap((s) => [...s.y])));
      if (!p.yr) { const pad = (y1 - y0) * 0.08 || 1; y0 -= pad; y1 += pad; if (y0 > 0 && y0 < (y1 - y0) * 0.4) y0 = 0; }
      if (x0 === x1) x1 = x0 + 1;
      const lg = !!p.logx, lx0 = Math.log10(x0), lx1 = Math.log10(x1);
      const X = (v) => ml + ((lg ? (Math.log10(v) - lx0) / (lx1 - lx0) : (v - x0) / (x1 - x0)) * pw);
      const Y = (v) => mt + (1 - (v - y0) / (y1 - y0)) * ph;
      const [xf, xp] = lg ? [1, ''] : prefixOf(Math.max(Math.abs(x0), Math.abs(x1)));
      const [yf, yp] = prefixOf(Math.max(Math.abs(y0), Math.abs(y1)));
      const xt = lg
        ? Array.from({ length: Math.ceil(lx1) - Math.floor(lx0) + 1 }, (_, i) => 10 ** (Math.floor(lx0) + i)).filter((v) => v >= x0 * 0.999 && v <= x1 * 1.001).map((v) => ({ x: X(v), s: fmt(v) }))
        : ticks(x0 / xf, x1 / xf).map((v) => ({ x: X(v * xf), s: String(v) }));
      const yt = ticks(y0 / yf, y1 / yf).map((v) => ({ y: Y(v * yf), s: String(v) }));
      const paths = S.map((s, i) => {
        const stride = Math.ceil(s.x.length / 800);
        let d = '';
        for (let k = 0; k < s.x.length; k += stride) {
          if (!Number.isFinite(s.y[k])) continue;
          d += (d ? 'L' : 'M') + X(s.x[k]).toFixed(1) + ' ' + Y(s.y[k]).toFixed(1);
        }
        return { d, c: s.c || i + 1, dash: s.dash, n: s.n };
      });
      const marks = (p.marks || []).map((m) => ({ x: X(m.x), label: m.label }));
      const arrows = (p.arrows || []).map((a) => ({ x: X(a.x), y0: Y(0), y1: Y(a.h), label: a.label }));
      return {
        W, H, ml, mt, pw, ph, X, Y, x0, x1, xt, yt, paths, marks, arrows, lg, y0: Y(0), zero: y0 < 0 && y1 > 0,
        xlab: `${p.xl || ''}${p.xu || xp ? ` (${xp}${p.xu || ''})` : ''}`, ylab: `${p.yl || ''}${p.yu || yp ? ` (${yp}${p.yu || ''})` : ''}`,
        vb: `0 0 ${W} ${H}`, clip: 'clip' + id,
      };
    });
    const move = (e) => {
      const r = e.currentTarget.getBoundingClientRect(), q = g.value, px = ((e.clientX - r.left) / r.width) * q.W;
      const f = Math.min(1, Math.max(0, (px - q.ml) / q.pw));
      const x = q.lg ? 10 ** (Math.log10(q.x0) + f * (Math.log10(q.x1) - Math.log10(q.x0))) : q.x0 + f * (q.x1 - q.x0);
      const xs = props.p.series[0].x;
      let lo = 0, hi = xs.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] > x) hi = m; else lo = m; }
      hov.value = Math.abs(xs[lo] - x) <= Math.abs(xs[hi] - x) ? lo : hi;
    };
    const hover = computed(() => {
      if (hov.value == null) return null;
      const p = props.p, i = hov.value, q = g.value, s0 = p.series[0];
      return {
        x: q.X(s0.x[i]),
        dots: p.series.map((s, k) => ({ x: q.X(s.x[Math.min(i, s.x.length - 1)]), y: q.Y(s.y[Math.min(i, s.y.length - 1)]), c: s.c || k + 1 })),
        text: `${p.xl || 'x'} = ${fmt(s0.x[i], p.xu || '')}   ` + p.series.map((s) => `${s.n || p.yl || 'y'} = ${fmt(s.y[Math.min(i, s.y.length - 1)], s.u ?? p.yu ?? '')}`).join('   '),
      };
    });
    return { g, hov, move, hover };
  },
  template: `
  <figure class="plot" dir="ltr">
    <figcaption v-if="p.title">{{ p.title }}</figcaption>
    <svg :viewBox="g.vb" @pointermove="move" @pointerleave="hov = null" role="img">
      <defs><clipPath :id="g.clip"><rect :x="g.ml" :y="g.mt" :width="g.pw" :height="g.ph"/></clipPath></defs>
      <g class="pg">
        <line v-for="t in g.xt" :x1="t.x" :x2="t.x" :y1="g.mt" :y2="g.mt + g.ph"/>
        <line v-for="t in g.yt" :y1="t.y" :y2="t.y" :x1="g.ml" :x2="g.ml + g.pw"/>
      </g>
      <line v-if="g.zero" class="pz" :x1="g.ml" :x2="g.ml + g.pw" :y1="g.y0" :y2="g.y0"/>
      <rect class="pf" :x="g.ml" :y="g.mt" :width="g.pw" :height="g.ph"/>
      <g class="pt">
        <text v-for="t in g.xt" :x="t.x" :y="g.mt + g.ph + 16" text-anchor="middle">{{ t.s }}</text>
        <text v-for="t in g.yt" :x="g.ml - 7" :y="t.y + 4" text-anchor="end">{{ t.s }}</text>
        <text :x="g.ml + g.pw / 2" :y="g.H - 5" text-anchor="middle" class="pl">{{ g.xlab }}</text>
        <text :x="12" :y="g.mt + g.ph / 2" text-anchor="middle" class="pl" :transform="'rotate(-90 12 ' + (g.mt + g.ph / 2) + ')'">{{ g.ylab }}</text>
      </g>
      <g :clip-path="'url(#' + g.clip + ')'">
        <g v-for="m in g.marks"><line class="pm" :x1="m.x" :x2="m.x" :y1="g.mt" :y2="g.mt + g.ph"/><text :x="m.x + 4" :y="g.mt + 12" class="pmt">{{ m.label }}</text></g>
        <path v-for="s in g.paths" :d="s.d" :class="['ps', 'c' + s.c, s.dash ? 'dash' : '']"/>
        <g v-for="a in g.arrows" class="pa"><line :x1="a.x" :x2="a.x" :y1="a.y0" :y2="a.y1"/><path :d="'M' + (a.x - 4) + ' ' + (a.y1 + 8 * Math.sign(a.y0 - a.y1)) + 'L' + a.x + ' ' + a.y1 + 'L' + (a.x + 4) + ' ' + (a.y1 + 8 * Math.sign(a.y0 - a.y1))"/><text :x="a.x + 6" :y="a.y1 + 12">{{ a.label }}</text></g>
      </g>
      <g v-if="hover" class="ph"><line :x1="hover.x" :x2="hover.x" :y1="g.mt" :y2="g.mt + g.ph"/><circle v-for="d in hover.dots" :cx="d.x" :cy="d.y" r="4" :class="'c' + d.c"/></g>
    </svg>
    <div class="plegend">
      <span v-for="(s, i) in g.paths" v-show="s.n" :class="'k c' + s.c"><i :class="{ dash: s.dash }"></i>{{ s.n }}</span>
      <span class="pread">{{ hover ? hover.text : '' }}</span>
    </div>
  </figure>`,
};

export const PhasorPlot = {
  name: 'PhasorPlot',
  props: { items: Array, unit: { type: String, default: '' }, title: String },
  setup(props) {
    const g = computed(() => {
      const S = 100;
      const pts = props.items.flatMap((a) => [[a.re, a.im], [(a.from?.[0] || 0) + a.re, (a.from?.[1] || 0) + a.im]]);
      const m = Math.max(1e-12, ...pts.flatMap((q) => [Math.abs(q[0]), Math.abs(q[1])])) * 1.15;
      const k = S / m;
      const ar = props.items.map((a, i) => {
        const x0 = (a.from?.[0] || 0) * k, y0 = -(a.from?.[1] || 0) * k, x1 = x0 + a.re * k, y1 = y0 - a.im * k;
        const th = Math.atan2(y1 - y0, x1 - x0), hd = 8;
        const head = `M${x1 - hd * Math.cos(th - 0.4)} ${y1 - hd * Math.sin(th - 0.4)}L${x1} ${y1}L${x1 - hd * Math.cos(th + 0.4)} ${y1 - hd * Math.sin(th + 0.4)}`;
        return { x0, y0, x1, y1, head, c: a.c || (i % 4) + 1, n: a.n, lx: x1 + (x1 >= x0 ? 5 : -5), ly: y1 + (y1 <= y0 ? -5 : 11), anchor: x1 >= x0 ? 'start' : 'end' };
      });
      return { ar, m, S };
    });
    const maxLabel = computed(() => fmt(g.value.m / 1.15, props.unit));
    return { g, maxLabel };
  },
  template: `
  <figure class="plot phasor" dir="ltr">
    <figcaption v-if="title">{{ title }}</figcaption>
    <svg viewBox="-140 -125 280 250" role="img">
      <g class="pg"><circle r="100" fill="none"/><circle r="50" fill="none"/></g>
      <line class="pz" x1="-125" x2="125" y1="0" y2="0"/><line class="pz" y1="-115" y2="115" x1="0" x2="0"/>
      <text x="124" y="-5" class="pt" text-anchor="end">Re</text><text x="6" y="-108" class="pt">Im</text>
      <g v-for="a in g.ar" :class="'pv c' + a.c"><line :x1="a.x0" :y1="a.y0" :x2="a.x1" :y2="a.y1"/><path :d="a.head"/><text :x="a.lx" :y="a.ly" :text-anchor="a.anchor">{{ a.n }}</text></g>
    </svg>
    <div class="plegend"><span class="pread">{{ maxLabel }} = outer circle</span></div>
  </figure>`,
};
