/* =========================================================================
   Arman: shared helpers and Alpine components.
   Load at the end of <body>, before assets/js/layout.js and before the
   page script. Alpine itself is loaded with `defer`, so everything here
   (and every `alpine:init` listener) is registered before Alpine starts.
   ========================================================================= */

/* ---------------------------------------------------------------------------
   Small helpers (global, usable directly inside Alpine expressions)
   ------------------------------------------------------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
};
const NF = new Intl.NumberFormat('en-US');
/** Format a number with thousands separators and Latin digits. */
const fmt = (n) => NF.format(Number(n) || 0);
/** Compact number (12.5K). */
const compact = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'K' : String(Math.round(n));
/** Normalize Persian/Arabic variants and ZWNJ for searching. */
const norm = (s) => String(s ?? '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').toLowerCase();
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10);
/** Deterministic pseudo random generator for demo data. */
function seeded(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}
/** Parse "4,850,000" -> 4850000 */
const parseNum = (s) => Number(String(s ?? '').replace(/[^\d.-]/g, '')) || 0;

const TONES = {
  primary: { soft: 'bg-primary/10 text-primary', badge: 'bg-primary/10 text-primary', bg: 'bg-primary', dot: 'bg-primary ring-primary/15', icon: 'ti-info-circle' },
  success: { soft: 'bg-success/10 text-success', badge: 'bg-success/10 text-success', bg: 'bg-success', dot: 'bg-success ring-success/15', icon: 'ti-circle-check' },
  warning: { soft: 'bg-warning/10 text-warning', badge: 'bg-warning/10 text-warning', bg: 'bg-warning', dot: 'bg-warning ring-warning/15', icon: 'ti-alert-triangle' },
  error:   { soft: 'bg-danger/10 text-danger',   badge: 'bg-danger/10 text-danger',   bg: 'bg-danger',  dot: 'bg-danger ring-danger/15',   icon: 'ti-alert-circle' },
  danger:  { soft: 'bg-danger/10 text-danger',   badge: 'bg-danger/10 text-danger',   bg: 'bg-danger',  dot: 'bg-danger ring-danger/15',   icon: 'ti-alert-circle' },
  info:    { soft: 'bg-info/10 text-info',       badge: 'bg-info/10 text-info',       bg: 'bg-info',    dot: 'bg-info ring-info/15',       icon: 'ti-info-circle' },
  muted:   { soft: 'bg-fg/5 text-muted',         badge: 'bg-fg/5 text-muted',         bg: 'bg-subtle',  dot: 'bg-subtle ring-fg/10',       icon: 'ti-point' },
};
const AVATAR_TONES = ['bg-primary/15 text-primary', 'bg-success/15 text-success', 'bg-warning/15 text-warning', 'bg-info/15 text-info', 'bg-danger/15 text-danger'];
/** Stable avatar tone from any string. */
const avatarTone = (key) => { let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return AVATAR_TONES[h % AVATAR_TONES.length]; };
const initial = (name) => String(name || '').trim().charAt(0);

/* ---------------------------------------------------------------------------
   Jalali (Solar Hijri) calendar: port of the jalaali-js algorithm.
   ------------------------------------------------------------------------- */
const Jalali = (() => {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const div = (a, b) => ~~(a / b);
  const mod = (a, b) => a - ~~(a / b) * b;

  function jalCal(jy, withoutLeap) {
    const bl = breaks.length, gy = jy + 621;
    let leapJ = -14, jp = breaks[0], jm, jump, leap, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) throw new Error('Invalid Jalali year ' + jy);
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i]; jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    if (withoutLeap) return { gy, march };
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march };
  }
  function g2d(gy, gm, gd) {
    let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }
  function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy, gm, gd };
  }
  function j2d(jy, jm, jd) {
    const r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }
  function d2j(jdn) {
    const gy = d2g(jdn).gy;
    let jy = gy - 621, jd, jm, k;
    const r = jalCal(jy, false);
    const jdn1f = g2d(gy, 3, r.march);
    k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy, jm, jd }; }
      k -= 186;
    } else {
      jy -= 1; k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
    return { jy, jm, jd };
  }

  const pad = (n) => String(n).padStart(2, '0');
  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  const weekdaysShort = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  const api = {
    months, weekdays, weekdaysShort,
    toJalali(gy, gm, gd) { return d2j(g2d(gy, gm, gd)); },
    toGregorian(jy, jm, jd) { return d2g(j2d(jy, jm, jd)); },
    isLeap(jy) { return jalCal(jy, false).leap === 0; },
    monthLength(jy, jm) { return jm <= 6 ? 31 : jm <= 11 ? 30 : (api.isLeap(jy) ? 30 : 29); },
    fromDate(d) { return api.toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate()); },
    toDate(jy, jm, jd) { const g = api.toGregorian(jy, jm, jd); return new Date(g.gy, g.gm - 1, g.gd); },
    today() { return api.fromDate(new Date()); },
    /** {jy,jm,jd} -> "1405/09/11" */
    format(j) { return j ? j.jy + '/' + pad(j.jm) + '/' + pad(j.jd) : ''; },
    /** "1405/09/11" -> {jy,jm,jd} (also accepts "-" separators) */
    parse(s) {
      const m = String(s || '').match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
      return m ? { jy: +m[1], jm: +m[2], jd: +m[3] } : null;
    },
    todayStr() { return api.format(api.today()); },
    /** Weekday index with Saturday = 0 ... Friday = 6 */
    weekday(jy, jm, jd) { return (api.toDate(jy, jm, jd).getDay() + 1) % 7; },
    addDays(str, n) {
      const j = api.parse(str); if (!j) return str;
      const d = api.toDate(j.jy, j.jm, j.jd); d.setDate(d.getDate() + n);
      return api.format(api.fromDate(d));
    },
    /** Number of days between two Jalali strings (b - a). */
    diff(a, b) {
      const x = api.parse(a), y = api.parse(b); if (!x || !y) return 0;
      return Math.round((api.toDate(y.jy, y.jm, y.jd) - api.toDate(x.jy, x.jm, x.jd)) / 864e5);
    },
    /** "1405/09/11" -> "11 آذر 1405" */
    label(str, withYear = true) {
      const j = typeof str === 'string' ? api.parse(str) : str; if (!j) return '';
      return j.jd + ' ' + months[j.jm - 1] + (withYear ? ' ' + j.jy : '');
    },
  };
  return api;
})();

/** Locale display for real Date objects via Intl (Persian calendar, Latin digits). */
function formatDate(date, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', opts).format(date).replace(',', '،'); } catch (e) { return ''; }
}

/* ---------------------------------------------------------------------------
   Toasts, confirm dialog, copy, CSV, keyboard helpers
   ------------------------------------------------------------------------- */
function notify(type, title, msg) {
  window.dispatchEvent(new CustomEvent('toast', { detail: { type, title, msg } }));
}

const Arman = {
  tones: TONES,
  sleep, uid, seeded, fmt, compact, norm, parseNum, cssVar, formatDate, Jalali,

  /** Merge objects while preserving getters (object spread would evaluate them). */
  compose(...objs) {
    const out = {};
    objs.forEach((o) => Object.defineProperties(out, Object.getOwnPropertyDescriptors(o)));
    return out;
  },

  /** Promise-based confirm dialog. Resolves true/false. */
  confirm(opts = {}) {
    const s = window.Alpine && Alpine.store('confirm');
    if (!s) return Promise.resolve(window.confirm(opts.message || opts.title || ''));
    return s.ask(opts);
  },

  /** Copy text to clipboard with toast feedback. */
  async copy(text, msg = 'در کلیپ‌بورد کپی شد.') {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      notify('success', 'کپی شد', msg);
      return true;
    } catch (e) {
      notify('error', 'کپی انجام نشد', 'مرورگر اجازه‌ی دسترسی به کلیپ‌بورد را نداد.');
      return false;
    }
  },

  /** Download rows (array of arrays) as a UTF-8 CSV that Excel opens correctly. */
  downloadCSV(filename, rows) {
    const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = '﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  /** Password strength 0..4 with Persian label and tone. */
  passwordStrength(pw = '') {
    let s = 0;
    if (pw.length >= 8) s++;
    if (pw.length >= 12) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    s = Math.min(4, pw ? Math.max(1, s - (pw.length < 8 ? 1 : 0)) : 0);
    const map = [
      { label: '', tone: 'bg-line', text: 'text-subtle' },
      { label: 'خیلی ضعیف', tone: 'bg-danger', text: 'text-danger' },
      { label: 'ضعیف', tone: 'bg-warning', text: 'text-warning' },
      { label: 'خوب', tone: 'bg-info', text: 'text-info' },
      { label: 'قوی', tone: 'bg-success', text: 'text-success' },
    ];
    return { score: s, ...map[s] };
  },

  /** Countdown pieces for a target timestamp. */
  remaining(target) {
    const ms = Math.max(0, target - Date.now());
    const s = Math.floor(ms / 1000);
    return { ms, days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  },

  pad2: (n) => String(n).padStart(2, '0'),

  /** Is a string a valid email? */
  isEmail: (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()),
  /** Iranian mobile number 09xxxxxxxxx */
  isMobile: (s) => /^09\d{9}$/.test(String(s || '').trim()),
};

/**
 * Keep x-for the source of truth when dragging with SortableJS (x-sort / Sortable):
 * put the moved DOM node back where it was, then let `apply` update the data.
 * Lists need data-list="…" and items data-id="…".
 * apply(id, fromListKey, toListKey, newIndex)
 */
function sortSync(e, apply) {
  const { item, from, to, oldIndex, newIndex } = e;
  if (from === to && oldIndex === newIndex) return;
  item.remove();
  const kids = [...from.children].filter((c) => c.tagName !== 'TEMPLATE');
  from.insertBefore(item, kids[oldIndex] || null);
  apply(item.dataset.id, from.dataset.list, to.dataset.list, newIndex);
}

/** Arrow-key navigation inside role="tablist" (RTL aware). Use: @keydown="tabKeys($event)" */
function tabKeys(e) {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
  if (!keys.includes(e.key)) return;
  const list = e.currentTarget;
  const tabs = [...list.querySelectorAll('[role="tab"],[role="radio"]')].filter((t) => !t.disabled);
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const rtl = getComputedStyle(list).direction === 'rtl';
  let n = i;
  if (e.key === 'Home') n = 0;
  else if (e.key === 'End') n = tabs.length - 1;
  else n = (i + ((e.key === 'ArrowLeft') === rtl ? 1 : -1) + tabs.length) % tabs.length;
  tabs[n].focus();
  tabs[n].click();
}

/** Arrow-key navigation inside role="menu" panels. Use: @keydown="menuKeys($event)" */
function menuKeys(e) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
  const items = [...e.currentTarget.querySelectorAll('[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]')].filter((x) => !x.disabled && x.offsetParent !== null);
  if (!items.length) return;
  e.preventDefault();
  const i = items.indexOf(document.activeElement);
  let n = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
  items[n].focus();
}

/* ---------------------------------------------------------------------------
   Charts: shared palette, base options, RTL tooltip and re-theme registry
   ------------------------------------------------------------------------- */
const Charts = {
  list: [],
  palette() {
    return {
      dark: document.documentElement.classList.contains('dark'),
      c1: cssVar('--chart-1'), c2: cssVar('--chart-2'), c3: cssVar('--chart-3'), c4: cssVar('--chart-4'), c5: cssVar('--chart-5'),
      series: ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5'].map(cssVar),
      line: cssVar('--line'), lineStrong: cssVar('--line-strong'), fg: cssVar('--fg'), muted: cssVar('--subtle'),
      surface: cssVar('--surface'), canvas: cssVar('--canvas'), primary: cssVar('--primary'),
      success: cssVar('--success'), warning: cssVar('--warning'), danger: cssVar('--danger'), info: cssVar('--info'),
    };
  },
  /** Base options every chart shares (font, theme, grid, axes). */
  base(p = Charts.palette()) {
    return {
      chart: { fontFamily: 'Vazirmatn, sans-serif', background: 'transparent', toolbar: { show: false }, zoom: { enabled: false }, animations: { speed: 450 } },
      theme: { mode: p.dark ? 'dark' : 'light' },
      dataLabels: { enabled: false },
      legend: { show: false },
      grid: { borderColor: p.line, strokeDashArray: 4, padding: { left: 12, right: 12, top: -8 }, xaxis: { lines: { show: false } } },
      xaxis: {
        labels: { style: { colors: p.muted, fontSize: '11px' }, rotate: 0, hideOverlappingLabels: true },
        axisBorder: { show: false }, axisTicks: { show: false }, tooltip: { enabled: false },
        crosshairs: { stroke: { color: p.lineStrong, width: 1, dashArray: 3 } },
      },
      yaxis: { labels: { style: { colors: p.muted, fontSize: '11px' } } },
      states: { hover: { filter: { type: 'lighten', value: 0.04 } }, active: { filter: { type: 'none' } } },
    };
  },
  /** RTL HTML tooltip: tip('عنوان', [{ color, name, value, unit }]) */
  tip(title, rows) {
    const r = rows.map((x) => `
      <div class="cx-tip-row">
        <span class="cx-dot" style="background:${x.color}"></span>
        <span class="cx-name">${x.name}</span>
        <span class="cx-val" dir="ltr">${x.value}</span>
        ${x.unit ? `<span class="cx-unit">${x.unit}</span>` : ''}
      </div>`).join('');
    return `<div class="cx-tip">${title ? `<div class="cx-tip-title">${title}</div>` : ''}${r}</div>`;
  },
  /** Resolves once ApexCharts is loaded and web fonts are ready. */
  ready() {
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const lib = new Promise((res) => {
      const t = () => (window.ApexCharts ? res() : setTimeout(t, 30));
      t();
    });
    return Promise.all([fonts, lib]);
  },
  /** Create a chart. `build` is a function returning options; it runs again on theme change. */
  async create(el, build) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return null;
    await Charts.ready();
    const chart = new ApexCharts(el, build());
    await chart.render();
    Charts.list.push({ el, chart, build });
    return chart;
  },
  /** Re-apply options for every live chart (called on theme toggle). */
  refresh() {
    Charts.list = Charts.list.filter((c) => document.body.contains(c.el));
    Charts.list.forEach((c) => c.chart.updateOptions(c.build(), false, false));
  },
};
Arman.charts = Charts;
window.addEventListener('theme-changed', () => requestAnimationFrame(Charts.refresh));

/* ---------------------------------------------------------------------------
   UI templates: elements with data-ui="name" get their inner markup here,
   synchronously, before Alpine starts (also inside <template> contents).
   ------------------------------------------------------------------------- */
const UI_TEMPLATES = {
  /* Searchable single-select combobox. x-data="combobox({ options })" x-model="..." */
  combobox: (d) => `
    <button type="button" x-ref="trigger" ${d.id ? `id="${d.id}"` : ''} class="input flex items-center justify-between gap-2 text-start ${d.size === 'sm' ? 'input-sm' : ''}"
            @click="toggle()" @keydown.down.prevent="openList()" :aria-expanded="String(open)" aria-haspopup="listbox" :class="invalid && 'is-invalid'">
      <span class="truncate" :class="!selected && 'text-subtle'" x-text="selected ? selected.label : placeholder"></span>
      <i class="ti ti-selector shrink-0 text-[16px] text-subtle"></i>
    </button>
    <div x-show="open" x-cloak x-transition.opacity.duration.100ms x-anchor.fixed.bottom-start.offset.6="$refs.trigger" class="floating" :style="{ width: width + 'px' }" @click.outside="close()">
      <div class="relative mb-1">
        <i class="ti ti-search pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[15px] text-subtle"></i>
        <input x-ref="search" x-model="q" type="text" class="input h-9 ps-9" :placeholder="searchPlaceholder" role="combobox" aria-autocomplete="list" :aria-expanded="String(open)" :aria-controls="listId" :aria-activedescendant="filtered[active] ? listId + '-' + active : null"
               @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="filtered[active] && choose(filtered[active])" @keydown.escape.prevent.stop="close(true)" @keydown.tab="close()">
      </div>
      <ul class="max-h-60 overflow-y-auto" role="listbox" :id="listId" x-ref="list">
        <template x-for="(o, i) in filtered" :key="o.value">
          <li role="option" :id="listId + '-' + i" :aria-selected="String(o.value === value)" @click="choose(o)" @mouseenter="active = i"
              class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]" :class="active === i ? 'bg-fg/5' : ''">
            <i x-show="o.icon" class="ti text-[16px] text-muted" :class="'ti-' + o.icon"></i>
            <span class="min-w-0 flex-1">
              <span class="block truncate" x-text="o.label"></span>
              <span x-show="o.hint" class="block truncate text-[11.5px] text-subtle" x-text="o.hint"></span>
            </span>
            <i x-show="o.value === value" class="ti ti-check text-[16px] text-primary"></i>
          </li>
        </template>
        <li x-show="!filtered.length" class="px-3 py-6 text-center text-[12.5px] text-muted">موردی پیدا نشد.</li>
      </ul>
    </div>`,

  /* Multi-select with chips. x-data="multiselect({ options })" x-model="arr" */
  multiselect: (d) => `
    <div x-ref="trigger" class="input flex h-auto min-h-10 cursor-text flex-wrap items-center gap-1.5 py-1.5" :class="open && 'border-primary ring-4 ring-primary/15'" @click="openList(); $refs.search.focus()">
      <template x-for="v in value" :key="v">
        <span class="chip"><span class="truncate" x-text="labelOf(v)"></span>
          <button type="button" class="chip-remove" @click.stop="remove(v)" :aria-label="'حذف ' + labelOf(v)"><i class="ti ti-x text-[12px]"></i></button>
        </span>
      </template>
      <input x-ref="search" x-model="q" ${d.id ? `id="${d.id}"` : ''} type="text" class="h-7 min-w-24 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle" :placeholder="value.length ? '' : placeholder"
             role="combobox" aria-autocomplete="list" :aria-expanded="String(open)" :aria-controls="listId"
             @focus="openList()" @keydown.down.prevent="openList(); move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="filtered[active] && toggleOpt(filtered[active])"
             @keydown.backspace="!q && value.length && remove(value[value.length - 1])" @keydown.escape.stop="close()" @keydown.tab="close()">
    </div>
    <div x-show="open" x-cloak x-transition.opacity.duration.100ms x-anchor.fixed.bottom-start.offset.6="$refs.trigger" class="floating" :style="{ width: width + 'px' }" @click.outside="!$refs.trigger.contains($event.target) && close()">
      <ul class="max-h-60 overflow-y-auto" role="listbox" :id="listId" aria-multiselectable="true">
        <template x-for="(o, i) in filtered" :key="o.value">
          <li role="option" :aria-selected="String(value.includes(o.value))" @click="toggleOpt(o)" @mouseenter="active = i"
              class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]" :class="active === i ? 'bg-fg/5' : ''">
            <input type="checkbox" class="check pointer-events-none" tabindex="-1" :checked="value.includes(o.value)">
            <span class="flex-1 truncate" x-text="o.label"></span>
            <span x-show="o.count != null" class="text-[11.5px] tabular-nums text-subtle" x-text="o.count"></span>
          </li>
        </template>
        <li x-show="!filtered.length" class="px-3 py-6 text-center text-[12.5px] text-muted">موردی پیدا نشد.</li>
      </ul>
    </div>`,

  /* Tag input. x-data="tagInput()" x-model="arr" */
  taginput: (d) => `
    <div class="input flex h-auto min-h-10 cursor-text flex-wrap items-center gap-1.5 py-1.5 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15" @click="$refs.inp.focus()">
      <template x-for="(t, i) in value" :key="t + i">
        <span class="chip"><span class="truncate" x-text="t"></span>
          <button type="button" class="chip-remove" @click.stop="remove(i)" :aria-label="'حذف برچسب ' + t"><i class="ti ti-x text-[12px]"></i></button>
        </span>
      </template>
      <input x-ref="inp" x-model="draft" ${d.id ? `id="${d.id}"` : ''} type="text" class="h-7 min-w-16 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle" :placeholder="value.length ? '' : placeholder"
             @keydown.enter.prevent="add()" @keydown="($event.key === ',' || $event.key === '،') && ($event.preventDefault(), add())" @keydown.backspace="!draft && value.length && remove(value.length - 1)" @blur="add()" @paste="onPaste($event)">
    </div>`,

  /* Jalali date picker (single or range). x-data="datePicker({ range: true })" x-model="..." */
  datepicker: (d) => `
    <div class="relative" x-ref="trigger">
      <i class="ti ti-calendar pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[16px] text-subtle"></i>
      <button type="button" ${d.id ? `id="${d.id}"` : ''} class="input flex items-center ps-9 text-start ${d.size === 'sm' ? 'input-sm' : ''}" :class="invalid && 'is-invalid'" @click="toggle()" :aria-expanded="String(open)" aria-haspopup="dialog">
        <span class="flex-1 truncate tabular-nums" :class="!hasValue && 'text-subtle'" x-text="display || placeholder"></span>
      </button>
      <button type="button" x-show="hasValue && clearable" x-cloak class="absolute top-1/2 end-2 grid size-6 -translate-y-1/2 place-items-center rounded text-subtle hover:bg-fg/5 hover:text-fg" @click="clear()" aria-label="پاک کردن تاریخ"><i class="ti ti-x text-[14px]"></i></button>
    </div>
    <div x-show="open" x-cloak x-transition.opacity.duration.100ms x-anchor.fixed.bottom-start.offset.6="$refs.trigger" class="floating w-[296px] p-3" role="dialog" aria-label="انتخاب تاریخ" @click.outside="close()" @keydown.escape.stop="close()">
      <div class="mb-2 flex items-center justify-between">
        <button type="button" class="icon-btn size-8" @click="prev()" aria-label="ماه قبل"><i class="ti ti-chevron-right text-[16px]"></i></button>
        <p class="text-[13.5px] font-semibold"><span x-text="monthName"></span> <span class="tabular-nums" x-text="view.jy"></span></p>
        <button type="button" class="icon-btn size-8" @click="next()" aria-label="ماه بعد"><i class="ti ti-chevron-left text-[16px]"></i></button>
      </div>
      <div class="grid grid-cols-7 text-center text-[11.5px] text-subtle">
        <template x-for="(w, i) in weekdays" :key="i"><span class="py-1" :class="i === 6 && 'text-danger'" x-text="w"></span></template>
      </div>
      <div class="grid grid-cols-7 gap-y-0.5" role="grid">
        <template x-for="c in cells" :key="c.key">
          <button type="button" class="h-9 text-[12.5px] tabular-nums transition" :disabled="!c.day || !!c.disabled"
                  :class="cellClass(c)" @click="c.day && pick(c.str)" @mouseenter="hover = c.str" :aria-pressed="c.day ? String(isSelected(c.str)) : null" :aria-label="c.day ? c.label : null" x-text="c.day || ''"></button>
        </template>
      </div>
      <div class="mt-2 flex items-center justify-between border-t border-line pt-2.5">
        <button type="button" class="btn btn-ghost btn-sm" @click="goToday()">امروز</button>
        <p x-show="range" class="text-[11.5px] text-subtle" x-text="rangeHint"></p>
      </div>
    </div>`,

  /* OTP input. x-data="otpInput({ length: 6 })" x-model="code" */
  otp: (d) => `
    <div class="flex justify-center gap-2" dir="ltr" @paste.prevent="onPaste($event)">
      <template x-for="(c, i) in digits" :key="i">
        <input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="1" :aria-label="'رقم ' + (i + 1)"
               class="input h-12 w-12 min-w-0 shrink px-0 text-center text-[18px] font-semibold tabular-nums ${d.size === 'sm' ? 'h-10 w-10 text-[16px]' : ''}" :class="invalid && 'is-invalid'"
               :value="c" @input="onInput($event, i)" @keydown="onKey($event, i)" @focus="$event.target.select()" :data-otp="i">
      </template>
    </div>`,

  /* Dual-handle range. x-data="dualRange({ min, max, step, value: [a, b] })" x-model="arr" */
  dualrange: () => `
    <div class="dual-range">
      <div class="dual-range-track"><div class="dual-range-fill" :style="fillStyle"></div></div>
      <input type="range" :min="min" :max="max" :step="step" :value="value[0]" @input="setLow($event.target.value)" aria-label="حداقل" :aria-valuetext="fmt(value[0])">
      <input type="range" :min="min" :max="max" :step="step" :value="value[1]" @input="setHigh($event.target.value)" aria-label="حداکثر" :aria-valuetext="fmt(value[1])">
    </div>`,

  /* Money input with thousands separator and a unit at the visual right. x-data="money()" x-model="price" */
  money: (d) => `
    <div class="relative">
      <input type="text" inputmode="numeric" dir="ltr" ${d.id ? `id="${d.id}"` : ''} class="input field-ltr pe-14 ${d.size === 'sm' ? 'input-sm' : ''}" :class="invalid && 'is-invalid'"
             :value="text" @input="onInput($event)" placeholder="${d.placeholder || '0'}" autocomplete="off">
      <span class="input-affix start-3">${d.unit || 'تومان'}</span>
    </div>`,

  /* Pagination bar. Reads page/pages/pageList/from/to/total/per from the parent table scope. */
  pagination: (d) => `
    <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[12.5px] text-muted">
      <div class="flex items-center gap-3">
        <p x-show="total">نمایش <span class="font-medium tabular-nums text-fg" x-text="from"></span> تا <span class="font-medium tabular-nums text-fg" x-text="to"></span> از <span class="font-medium tabular-nums text-fg" x-text="total"></span> ${d.noun || 'مورد'}</p>
        ${d.sizes ? `<label class="hidden items-center gap-2 sm:flex">در هر صفحه
          <select class="input input-sm select w-20 tabular-nums" x-model.number="per" @change="page = 1">${d.sizes.split(',').map((n) => `<option value="${n}">${n}</option>`).join('')}</select></label>` : ''}
      </div>
      <nav class="flex items-center gap-1" x-show="pages > 1" aria-label="صفحه‌بندی">
        <button type="button" class="icon-btn size-8" :disabled="page === 1" @click="page--" aria-label="صفحه‌ی قبل"><i class="ti ti-chevron-right text-[16px]"></i></button>
        <template x-for="(p, i) in pageList" :key="i">
          <span>
            <span x-show="p === '…'" class="inline-grid size-8 place-items-center text-subtle">…</span>
            <button type="button" x-show="p !== '…'" class="size-8 rounded-lg text-[12.5px] font-medium tabular-nums transition" :class="page === p ? 'bg-primary/10 text-primary' : 'hover:bg-fg/5'" :aria-current="page === p ? 'page' : null" @click="page = p" x-text="p"></button>
          </span>
        </template>
        <button type="button" class="icon-btn size-8" :disabled="page === pages" @click="page++" aria-label="صفحه‌ی بعد"><i class="ti ti-chevron-left text-[16px]"></i></button>
      </nav>
    </div>`,
};

function expandTemplates(root) {
  root.querySelectorAll('[data-ui]').forEach((el) => {
    if (el.dataset.uiDone) return;
    const fn = UI_TEMPLATES[el.dataset.ui];
    if (!fn) { console.warn('Unknown data-ui template:', el.dataset.ui); return; }
    el.insertAdjacentHTML('beforeend', fn(el.dataset));
    el.dataset.uiDone = '1';
    const model = { combobox: 'value', multiselect: 'value', taginput: 'value', datepicker: 'value', otp: 'value', dualrange: 'value', money: 'value' }[el.dataset.ui];
    if (model && !el.hasAttribute('x-modelable')) el.setAttribute('x-modelable', model);
  });
  root.querySelectorAll('template').forEach((t) => expandTemplates(t.content));
}
Arman.expandTemplates = expandTemplates;
Arman.templates = UI_TEMPLATES;

/* ---------------------------------------------------------------------------
   Toast + confirm containers (injected into every page)
   ------------------------------------------------------------------------- */
function injectGlobalUI() {
  if (document.querySelector('[data-toasts]')) return;
  document.body.insertAdjacentHTML('beforeend', `
  <div data-toasts class="pointer-events-none fixed bottom-4 end-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite" x-data>
    <template x-for="t in $store.toasts.items" :key="t.id">
      <div x-show="t.show" role="status"
           x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0 translate-y-2" x-transition:enter-end="opacity-100 translate-y-0"
           x-transition:leave="transition ease-in duration-150" x-transition:leave-start="opacity-100" x-transition:leave-end="opacity-0"
           class="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-elevated p-3.5 shadow-pop">
        <span class="grid size-8 shrink-0 place-items-center rounded-lg" :class="TONES[t.type].soft"><i class="ti text-[18px]" :class="TONES[t.type].icon"></i></span>
        <div class="min-w-0 flex-1 pt-0.5">
          <p class="text-[13.5px] font-semibold" x-text="t.title"></p>
          <p x-show="t.msg" class="mt-0.5 text-[12.5px] leading-6 text-muted" x-text="t.msg"></p>
        </div>
        <button type="button" class="icon-btn size-7" @click="$store.toasts.dismiss(t.id)" aria-label="بستن اعلان"><i class="ti ti-x text-[15px]"></i></button>
      </div>
    </template>
  </div>

  <div x-data x-show="$store.confirm.open" x-cloak class="overlay z-[85]" @keydown.escape.window="$store.confirm.open && $store.confirm.done(false)">
    <div x-show="$store.confirm.open" x-transition.opacity class="overlay-backdrop" @click="$store.confirm.done(false)"></div>
    <div x-show="$store.confirm.open" x-trap.noscroll.inert="$store.confirm.open"
         x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0 translate-y-3 sm:translate-y-0 sm:scale-95" x-transition:enter-end="opacity-100 translate-y-0 sm:scale-100"
         class="modal max-w-md" role="alertdialog" aria-modal="true" aria-labelledby="cf-title" aria-describedby="cf-msg">
      <div class="flex gap-4 p-5">
        <span class="grid size-11 shrink-0 place-items-center rounded-full" :class="TONES[$store.confirm.tone].soft"><i class="ti text-[22px]" :class="'ti-' + $store.confirm.icon"></i></span>
        <div class="min-w-0 flex-1">
          <h2 id="cf-title" class="text-[15px] font-semibold" x-text="$store.confirm.title"></h2>
          <p id="cf-msg" class="mt-1.5 text-[13px] leading-6 text-muted" x-text="$store.confirm.message"></p>
        </div>
      </div>
      <div class="modal-footer bg-canvas/50">
        <button type="button" class="btn btn-secondary" @click="$store.confirm.done(false)" x-text="$store.confirm.cancelText"></button>
        <button type="button" class="btn" :class="$store.confirm.tone === 'danger' ? 'btn-danger' : 'btn-primary'" @click="$store.confirm.done(true)" x-text="$store.confirm.confirmText"></button>
      </div>
    </div>
  </div>`);
}

/* Expand data-ui placeholders and inject shared UI right now (before Alpine starts). */
expandTemplates(document);
injectGlobalUI();

/* ---------------------------------------------------------------------------
   Alpine registrations
   ------------------------------------------------------------------------- */
document.addEventListener('alpine:init', () => {
  /* ---- Stores ---- */
  Alpine.store('theme', {
    dark: document.documentElement.classList.contains('dark'),
    toggle() {
      this.dark = !this.dark;
      document.documentElement.classList.toggle('dark', this.dark);
      store.set('theme', this.dark ? 'dark' : 'light');
      window.dispatchEvent(new CustomEvent('theme-changed', { detail: { dark: this.dark } }));
    },
  });

  Alpine.store('toasts', {
    items: [],
    push({ type = 'info', title = '', msg = '' } = {}) {
      if (!TONES[type]) type = 'info';
      const id = Date.now() + Math.random();
      this.items.push({ id, type, title, msg, show: false });
      Alpine.nextTick(() => { const t = this.items.find((x) => x.id === id); if (t) t.show = true; });
      setTimeout(() => this.dismiss(id), 4500);
    },
    dismiss(id) {
      const t = this.items.find((x) => x.id === id);
      if (!t) return;
      t.show = false;
      setTimeout(() => { this.items = this.items.filter((x) => x.id !== id); }, 200);
    },
  });
  window.addEventListener('toast', (e) => Alpine.store('toasts').push(e.detail || {}));

  Alpine.store('confirm', {
    open: false, title: '', message: '', confirmText: 'تأیید', cancelText: 'انصراف', tone: 'danger', icon: 'alert-triangle', _resolve: null,
    ask({ title = 'آیا مطمئن هستید؟', message = '', confirmText = 'تأیید', cancelText = 'انصراف', tone = 'danger', icon = 'alert-triangle' } = {}) {
      Object.assign(this, { title, message, confirmText, cancelText, tone, icon, open: true });
      return new Promise((res) => { this._resolve = res; });
    },
    done(v) { this.open = false; if (this._resolve) this._resolve(v); this._resolve = null; },
  });

  /* ---- Magics ---- */
  Alpine.magic('copy', () => (text, msg) => Arman.copy(text, msg));
  Alpine.magic('confirm', () => (opts) => Arman.confirm(opts));

  /* ---- Dropdown / popover ---- */
  Alpine.data('dropdown', () => ({
    open: false,
    toggle() { this.open ? this.close() : this.show(); },
    show() { this.open = true; },
    close(focusTrigger) {
      if (!this.open) return;
      this.open = false;
      if (focusTrigger && this.$refs.trigger) this.$refs.trigger.focus();
    },
    /** Open and focus the first menu item (keyboard users). */
    openFocus() {
      this.open = true;
      this.$nextTick(() => { const p = this.$refs.panel; const f = p && p.querySelector('[role^="menuitem"],button,a,input'); f && f.focus(); });
    },
  }));

  /* ---- Combobox ---- */
  Alpine.data('combobox', (cfg = {}) => ({
    options: cfg.options || [],
    value: cfg.value ?? null,
    placeholder: cfg.placeholder || 'انتخاب کنید',
    searchPlaceholder: cfg.searchPlaceholder || 'جستجو…',
    invalid: false,
    open: false, q: '', active: 0, width: 240,
    listId: 'cb-' + uid(),
    get selected() { return this.options.find((o) => o.value === this.value) || null; },
    get filtered() {
      const q = norm(this.q.trim());
      return q ? this.options.filter((o) => norm(o.label + ' ' + (o.hint || '')).includes(q)) : this.options;
    },
    toggle() { this.open ? this.close() : this.openList(); },
    openList() {
      this.width = Math.max(this.$refs.trigger.offsetWidth, 200);
      this.q = ''; this.open = true;
      const i = this.options.findIndex((o) => o.value === this.value);
      this.active = i < 0 ? 0 : i;
      this.$nextTick(() => this.$refs.search.focus());
    },
    close(focus) { this.open = false; if (focus) this.$refs.trigger.focus(); },
    move(step) {
      const n = this.filtered.length; if (!n) return;
      this.active = (this.active + step + n) % n;
      this.$nextTick(() => { const el = this.$refs.list.children[this.active]; el && el.scrollIntoView && el.scrollIntoView({ block: 'nearest' }); });
    },
    choose(o) { this.value = o.value; this.close(true); this.$dispatch('change', o.value); },
    init() { this.$watch('q', () => { this.active = 0; }); },
  }));

  /* ---- Multi-select ---- */
  Alpine.data('multiselect', (cfg = {}) => ({
    options: cfg.options || [],
    value: cfg.value || [],
    placeholder: cfg.placeholder || 'انتخاب کنید',
    open: false, q: '', active: 0, width: 240,
    listId: 'ms-' + uid(),
    get filtered() { const q = norm(this.q.trim()); return q ? this.options.filter((o) => norm(o.label).includes(q)) : this.options; },
    labelOf(v) { const o = this.options.find((x) => x.value === v); return o ? o.label : v; },
    openList() { if (this.open) return; this.width = Math.max(this.$refs.trigger.offsetWidth, 200); this.open = true; this.active = 0; },
    close() { this.open = false; this.q = ''; },
    move(step) { const n = this.filtered.length; if (n) this.active = (this.active + step + n) % n; },
    toggleOpt(o) {
      this.value = this.value.includes(o.value) ? this.value.filter((v) => v !== o.value) : [...this.value, o.value];
      this.q = '';
    },
    remove(v) { this.value = this.value.filter((x) => x !== v); },
  }));

  /* ---- Tag input ---- */
  Alpine.data('tagInput', (cfg = {}) => ({
    value: cfg.value || [],
    placeholder: cfg.placeholder || 'برچسب را بنویسید و Enter بزنید',
    max: cfg.max || 20,
    draft: '',
    add(text) {
      const parts = String(text ?? this.draft).split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
      parts.forEach((t) => { if (!this.value.includes(t) && this.value.length < this.max) this.value = [...this.value, t]; });
      this.draft = '';
    },
    remove(i) { this.value = this.value.filter((_, x) => x !== i); },
    onPaste(e) {
      const t = (e.clipboardData || window.clipboardData).getData('text');
      if (/[,،\n]/.test(t)) { e.preventDefault(); this.add(t); }
    },
  }));

  /* ---- Jalali date picker (single or range) ---- */
  Alpine.data('datePicker', (cfg = {}) => ({
    range: !!cfg.range,
    value: cfg.value ?? (cfg.range ? { start: '', end: '' } : ''),
    placeholder: cfg.placeholder || (cfg.range ? 'بازه‌ی تاریخ' : 'انتخاب تاریخ'),
    min: cfg.min || '', max: cfg.max || '',
    clearable: cfg.clearable !== false,
    invalid: false,
    open: false, hover: '',
    view: { jy: 1405, jm: 1 },
    weekdays: Jalali.weekdaysShort,
    todayStr: Jalali.todayStr(),
    init() { this.syncView(); },
    syncView() {
      const s = this.range ? (this.value && this.value.start) : this.value;
      const j = Jalali.parse(s) || Jalali.today();
      this.view = { jy: j.jy, jm: j.jm };
    },
    get hasValue() { return this.range ? !!(this.value && this.value.start) : !!this.value; },
    get display() {
      if (this.range) {
        const v = this.value || {};
        if (!v.start) return '';
        return Jalali.label(v.start, false) + ' تا ' + (v.end ? Jalali.label(v.end) : '…');
      }
      return this.value ? Jalali.label(this.value) : '';
    },
    get monthName() { return Jalali.months[this.view.jm - 1]; },
    get rangeHint() {
      const v = this.value || {};
      if (!v.start || v.end) return v.start ? (Jalali.diff(v.start, v.end) + 1) + ' روز' : 'تاریخ شروع را انتخاب کنید';
      return 'تاریخ پایان را انتخاب کنید';
    },
    get cells() {
      const { jy, jm } = this.view;
      const first = Jalali.weekday(jy, jm, 1);
      const len = Jalali.monthLength(jy, jm);
      const out = [];
      for (let i = 0; i < first; i++) out.push({ key: 'e' + i });
      for (let d = 1; d <= len; d++) {
        const str = Jalali.format({ jy, jm, jd: d });
        out.push({
          key: str, day: d, str, col: (first + d - 1) % 7,
          label: Jalali.label(str),
          disabled: !!((this.min && str < this.min) || (this.max && str > this.max)),
        });
      }
      return out;
    },
    isSelected(s) { return this.range ? (this.value.start === s || this.value.end === s) : this.value === s; },
    inRange(s) {
      if (!this.range) return false;
      const { start, end } = this.value || {};
      const e = end || (start && this.hover > start ? this.hover : '');
      return start && e && s > start && s < e;
    },
    cellClass(c) {
      if (!c.day) return '';
      const sel = this.isSelected(c.str);
      return [
        sel ? 'rounded-lg bg-primary font-semibold text-primary-fg' : this.inRange(c.str) ? 'bg-primary/10 text-fg' : 'rounded-lg hover:bg-fg/5',
        !sel && c.str === this.todayStr ? 'font-bold text-primary ring-1 ring-inset ring-primary/40 rounded-lg' : '',
        !sel && c.col === 6 && c.str !== this.todayStr ? 'text-danger' : '',
        c.disabled ? 'opacity-30 cursor-not-allowed' : '',
      ].join(' ');
    },
    toggle() { this.open ? this.close() : (this.syncView(), (this.open = true)); },
    close() { this.open = false; },
    prev() { this.view = this.view.jm === 1 ? { jy: this.view.jy - 1, jm: 12 } : { jy: this.view.jy, jm: this.view.jm - 1 }; },
    next() { this.view = this.view.jm === 12 ? { jy: this.view.jy + 1, jm: 1 } : { jy: this.view.jy, jm: this.view.jm + 1 }; },
    goToday() { const t = Jalali.today(); this.view = { jy: t.jy, jm: t.jm }; this.pick(this.todayStr); },
    pick(s) {
      if (!this.range) { this.value = s; this.close(); return; }
      const v = this.value || {};
      if (!v.start || v.end) this.value = { start: s, end: '' };
      else if (s < v.start) this.value = { start: s, end: v.start };
      else { this.value = { start: v.start, end: s }; this.close(); }
    },
    clear() { this.value = this.range ? { start: '', end: '' } : ''; },
  }));

  /* ---- OTP input ---- */
  Alpine.data('otpInput', (cfg = {}) => ({
    length: cfg.length || 6,
    value: '',
    invalid: false,
    get digits() { return Array.from({ length: this.length }, (_, i) => this.value[i] || ''); },
    box(i) { return this.$root.querySelector('[data-otp="' + i + '"]'); },
    setAt(i, ch) {
      const arr = this.digits; arr[i] = ch;
      this.value = arr.join('').slice(0, this.length);
      if (this.value.length === this.length && !arr.includes('')) this.$nextTick(() => this.$dispatch('otp-complete', this.value));
    },
    onInput(e, i) {
      const ch = e.target.value.replace(/\D/g, '').slice(-1);
      e.target.value = ch;
      const arr = this.digits; arr[i] = ch; this.value = arr.join('');
      if (ch && i < this.length - 1) this.box(i + 1).focus();
      if (arr.every(Boolean)) this.$nextTick(() => this.$dispatch('otp-complete', this.value));
    },
    onKey(e, i) {
      if (e.key === 'Backspace' && !e.target.value && i > 0) { e.preventDefault(); const arr = this.digits; arr[i - 1] = ''; this.value = arr.join(''); this.box(i - 1).focus(); }
      else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); this.box(i - 1).focus(); }
      else if (e.key === 'ArrowRight' && i < this.length - 1) { e.preventDefault(); this.box(i + 1).focus(); }
    },
    onPaste(e) {
      const t = (e.clipboardData || window.clipboardData).getData('text').replace(/[^\d۰-۹]/g, '')
        .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).slice(0, this.length);
      if (!t) return;
      this.value = t;
      this.$nextTick(() => { this.box(Math.min(t.length, this.length - 1)).focus(); });
      if (t.length === this.length) this.$nextTick(() => this.$dispatch('otp-complete', t));
    },
    reset() { this.value = ''; this.$nextTick(() => this.box(0).focus()); },
  }));

  /* ---- Dual range slider ---- */
  Alpine.data('dualRange', (cfg = {}) => ({
    min: cfg.min ?? 0, max: cfg.max ?? 100, step: cfg.step ?? 1,
    value: cfg.value || [cfg.min ?? 0, cfg.max ?? 100],
    get fillStyle() {
      const a = ((this.value[0] - this.min) / (this.max - this.min)) * 100;
      const b = ((this.value[1] - this.min) / (this.max - this.min)) * 100;
      return { insetInlineStart: a + '%', insetInlineEnd: (100 - b) + '%' };
    },
    setLow(v) { v = Math.min(Number(v), this.value[1] - this.step); this.value = [v, this.value[1]]; },
    setHigh(v) { v = Math.max(Number(v), this.value[0] + this.step); this.value = [this.value[0], v]; },
  }));

  /* ---- Money input: keeps a number, shows 4,850,000 ---- */
  Alpine.data('money', (cfg = {}) => ({
    value: cfg.value ?? 0,
    invalid: false,
    get text() { return this.value ? NF.format(this.value) : ''; },
    onInput(e) {
      const el = e.target;
      const caretFromEnd = el.value.length - el.selectionStart;
      this.value = parseNum(el.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
      el.value = this.text;
      const pos = Math.max(0, el.value.length - caretFromEnd);
      el.setSelectionRange(pos, pos);
    },
  }));

  /* ---- Generic client-side table controller ---- */
  Alpine.data('dataTable', (cfg) => Arman.table(cfg));
});

/**
 * Table controller factory. Compose it with page logic:
 *   x-data="Arman.compose(Arman.table({ rows, searchKeys: ['name'] }), { extra: 1 })"
 * Exposes: q, sortKey, sortDir, page, per, selected, hidden, filtered, sorted, paged,
 * pages, pageList, from, to, total, sort(), ariaSort(), toggleAll(), toggleRow(), ...
 */
Arman.table = function (cfg = {}) {
  return {
    rows: cfg.rows || [],
    q: '',
    sortKey: cfg.sortKey || null,
    sortDir: cfg.sortDir || 'asc',
    page: 1,
    per: cfg.per || 10,
    selected: [],
    hidden: cfg.hidden || {},
    idKey: cfg.idKey || 'id',
    searchKeys: cfg.searchKeys || [],
    /** Override in page code to add custom filters. */
    match() { return true; },
    sortValue(r, k) { return r[k]; },
    get filtered() {
      const q = norm(this.q.trim());
      return this.rows.filter((r) => this.match(r) && (!q || norm(this.searchKeys.map((k) => r[k]).join(' ')).includes(q)));
    },
    get sorted() {
      if (!this.sortKey) return this.filtered;
      const k = this.sortKey, dir = this.sortDir === 'asc' ? 1 : -1;
      return [...this.filtered].sort((a, b) => {
        const x = this.sortValue(a, k), y = this.sortValue(b, k);
        return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'fa')) * dir;
      });
    },
    get total() { return this.filtered.length; },
    get pages() { return Math.max(1, Math.ceil(this.total / this.per)); },
    get paged() {
      const page = Math.min(this.page, this.pages);
      return this.sorted.slice((page - 1) * this.per, page * this.per);
    },
    get from() { return this.total ? (Math.min(this.page, this.pages) - 1) * this.per + 1 : 0; },
    get to() { return Math.min(Math.min(this.page, this.pages) * this.per, this.total); },
    get pageList() {
      const n = this.pages, p = this.page;
      if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
      const s = new Set([1, n, p, p - 1, p + 1].filter((x) => x >= 1 && x <= n));
      const arr = [...s].sort((a, b) => a - b), out = [];
      arr.forEach((x, i) => { if (i && x - arr[i - 1] > 1) out.push('…'); out.push(x); });
      return out;
    },
    sort(k) {
      if (this.sortKey === k) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      else { this.sortKey = k; this.sortDir = 'asc'; }
    },
    ariaSort(k) { return this.sortKey === k ? (this.sortDir === 'asc' ? 'ascending' : 'descending') : 'none'; },
    sortIcon(k) { return this.sortKey !== k ? 'ti-selector text-subtle' : this.sortDir === 'asc' ? 'ti-chevron-up text-fg' : 'ti-chevron-down text-fg'; },
    isSelected(r) { return this.selected.includes(r[this.idKey]); },
    toggleRow(r) { const id = r[this.idKey]; this.selected = this.selected.includes(id) ? this.selected.filter((x) => x !== id) : [...this.selected, id]; },
    get pageIds() { return this.paged.map((r) => r[this.idKey]); },
    get allSelected() { return this.pageIds.length > 0 && this.pageIds.every((id) => this.selected.includes(id)); },
    get someSelected() { return !this.allSelected && this.pageIds.some((id) => this.selected.includes(id)); },
    toggleAll() {
      const ids = this.pageIds;
      this.selected = this.allSelected ? this.selected.filter((x) => !ids.includes(x)) : [...new Set([...this.selected, ...ids])];
    },
    clearSelection() { this.selected = []; },
    /** If you compose your own init(), call this.tableInit() from it. */
    tableInit() {
      ['q', 'per'].forEach((k) => this.$watch(k, () => { this.page = 1; }));
      this.$watch('pages', (n) => { if (this.page > n) this.page = n; });
    },
    init() { this.tableInit(); },
  };
};

window.Arman = Arman;
window.Jalali = Jalali;
