/* =========================================================================
   Arman: theme bootstrap.
   Load this file synchronously in <head>, AFTER assets/css/app.css and
   BEFORE the Tailwind browser script. It:
     1. applies dark mode and the sidebar state before first paint (no flash);
     2. injects the ONE shared Tailwind theme (<style type="text/tailwindcss">),
        so every page compiles with the same @theme and component classes.
   ========================================================================= */
(function () {
  'use strict';

  /* ---------- 1. Theme + sidebar state before paint ---------- */
  try {
    var t = localStorage.getItem('theme');
    var dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
    if (localStorage.getItem('sb-collapsed') === '1') document.documentElement.classList.add('sb-mini-init');
  } catch (e) { /* storage unavailable */ }

  /* ---------- 2. Shared Tailwind theme ---------- */
  var css = String.raw`
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --font-sans: "Vazirmatn", ui-sans-serif, system-ui, sans-serif;
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-elevated: var(--elevated);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-fg: var(--fg);
  --color-muted: var(--muted);
  --color-subtle: var(--subtle);
  --color-primary: var(--primary);
  --color-primary-fg: var(--primary-fg);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-info: var(--info);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --radius-lg: var(--r-lg);
  --radius-xl: var(--r-xl);
  --shadow-card: var(--sh-card);
  --shadow-pop: var(--sh-pop);
}

@layer base {
  html { -webkit-tap-highlight-color: transparent; }
  body { @apply bg-canvas font-sans text-fg antialiased; }
  :where(a, button, summary, [tabindex]):focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; border-radius: 6px; }
  button:not(:disabled), [role="button"]:not([aria-disabled="true"]) { cursor: pointer; }
  /* Keep absolutely positioned children (e.g. .sr-only) from escaping scroll wrappers. */
  :where(.overflow-x-auto, .overflow-auto) { position: relative; }
}

@layer components {
  /* Surfaces */
  .card { @apply rounded-xl border border-line bg-surface shadow-card; }
  .card-header { @apply flex flex-wrap items-start justify-between gap-3 px-5 pt-5; }
  .card-header-bordered { @apply flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4; }
  .card-body { @apply p-5; }
  .card-footer { @apply flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3.5; }
  .card-title { @apply text-[15px] font-semibold text-fg; }
  .card-sub { @apply mt-0.5 text-[12.5px] text-muted; }

  /* Page scaffold */
  .page { @apply mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:py-8; }
  .page-header { @apply flex flex-wrap items-end justify-between gap-4; }
  .page-title { @apply text-[22px] font-bold tracking-normal; }
  .page-sub { @apply mt-1 text-[13px] text-muted; }
  .page-actions { @apply flex flex-wrap items-center gap-2; }
  .section-title { @apply text-[13.5px] font-semibold text-fg; }

  /* Buttons */
  .btn { @apply inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-medium whitespace-nowrap transition outline-none select-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-50; }
  .btn-sm { @apply h-8 gap-1.5 px-2.5 text-[12.5px]; }
  .btn-lg { @apply h-11 px-5 text-[14px]; }
  .btn-block { @apply w-full; }
  .btn-primary { @apply bg-primary text-primary-fg hover:opacity-90; }
  .btn-secondary { @apply border border-line bg-surface text-fg hover:bg-fg/[.04]; }
  .btn-ghost { @apply text-muted hover:bg-fg/5 hover:text-fg; }
  .btn-soft { @apply bg-primary/10 text-primary hover:bg-primary/15; }
  .btn-danger { @apply bg-danger text-white hover:opacity-90 dark:text-canvas; }
  .btn-danger-soft { @apply bg-danger/10 text-danger hover:bg-danger/15; }
  .btn-icon { @apply w-9 px-0; }
  .btn-icon.btn-sm { @apply w-8; }
  .btn-icon.btn-lg { @apply w-11; }
  .icon-btn { @apply relative inline-grid size-9 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-fg/5 hover:text-fg outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-40; }
  .link { @apply font-medium text-primary hover:underline underline-offset-4; }

  /* Form controls */
  .input { @apply h-10 w-full rounded-lg border border-line bg-surface px-3 text-[13.5px] text-fg outline-none transition placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-fg/[.03] disabled:text-subtle disabled:hover:border-line read-only:bg-canvas read-only:focus:ring-0; }
  .input-sm { @apply h-8 rounded-md px-2.5 text-[12.5px]; }
  .input-lg { @apply h-12 px-4 text-[15px]; }
  .textarea { @apply block min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-[13.5px] leading-7 text-fg outline-none transition placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60; }
  .is-invalid, .is-invalid:hover { @apply border-danger focus:border-danger focus:ring-danger/15; }
  .is-valid, .is-valid:hover { @apply border-success focus:border-success focus:ring-success/15; }
  .label { @apply mb-1.5 block text-[12.5px] font-medium text-fg; }
  .label-required::after { content: " *"; @apply text-danger; }
  .help { @apply mt-1.5 text-[11.5px] leading-5 text-subtle; }
  .help-error { @apply mt-1.5 flex items-center gap-1 text-[11.5px] leading-5 text-danger; }
  .help-success { @apply mt-1.5 flex items-center gap-1 text-[11.5px] leading-5 text-success; }
  .input-group { @apply relative; }
  .input-affix { @apply pointer-events-none absolute top-1/2 -translate-y-1/2 text-[12px] text-subtle; }
  .field-ltr { @apply text-left tabular-nums; direction: ltr; }
  .kbd { @apply inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-canvas px-1.5 font-sans text-[10.5px] font-medium text-muted; }

  /* Floating panels */
  .floating { @apply z-[80] rounded-xl border border-line bg-elevated p-1.5 shadow-pop; }
  .menu-panel { @apply absolute z-50 mt-2 rounded-xl border border-line bg-elevated p-1.5 shadow-pop; }
  .menu-item { @apply flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[13px] text-fg transition outline-none hover:bg-fg/5 focus-visible:bg-fg/5 focus-visible:outline-none; }
  .menu-item-danger { @apply text-danger hover:bg-danger/10 focus-visible:bg-danger/10; }
  .menu-sep { @apply my-1 h-px bg-line; }
  .menu-label { @apply px-2.5 pt-1 pb-1.5 text-[11.5px] text-subtle; }

  /* Badges, chips, avatars */
  .badge { @apply inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap; }
  .badge-primary { @apply bg-primary/10 text-primary; }
  .badge-success { @apply bg-success/10 text-success; }
  .badge-warning { @apply bg-warning/10 text-warning; }
  .badge-danger { @apply bg-danger/10 text-danger; }
  .badge-info { @apply bg-info/10 text-info; }
  .badge-muted { @apply bg-fg/[.06] text-muted; }
  .badge-outline { @apply border border-line text-muted; }
  .badge-dot::before { content: ""; @apply size-1.5 rounded-full bg-current; }
  .chip { @apply inline-flex h-7 max-w-full items-center gap-1 rounded-md bg-fg/[.06] ps-2.5 pe-1 text-[12px] font-medium text-fg; }
  .chip-remove { @apply grid size-5 place-items-center rounded text-muted transition hover:bg-fg/10 hover:text-fg; }
  .avatar { @apply inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-[13px] font-bold text-primary select-none; }
  .avatar-sm { @apply size-7 text-[11px]; }
  .avatar-lg { @apply size-12 text-[16px]; }
  .avatar-xl { @apply size-20 text-[26px]; }
  .avatar-group { @apply flex items-center; }
  .avatar-group > * { @apply -ms-2 ring-2 ring-surface first:ms-0; }

  /* Tabs, segmented, pills */
  .tabs { @apply flex gap-5 overflow-x-auto border-b border-line; scrollbar-width: none; }
  .tab { @apply -mb-px shrink-0 border-b-2 border-transparent pb-2.5 text-[13px] font-medium whitespace-nowrap text-muted transition outline-none hover:text-fg aria-selected:border-primary aria-selected:text-fg focus-visible:text-fg; }
  .segmented { @apply inline-flex rounded-lg border border-line bg-canvas p-0.5; }
  .segment { @apply inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3.5 text-[12.5px] font-medium whitespace-nowrap text-muted transition outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-primary/30 aria-selected:bg-surface aria-selected:text-fg aria-selected:shadow-card aria-selected:ring-1 aria-selected:ring-line aria-checked:bg-surface aria-checked:text-fg aria-checked:shadow-card aria-checked:ring-1 aria-checked:ring-line aria-pressed:bg-surface aria-pressed:text-fg aria-pressed:shadow-card aria-pressed:ring-1 aria-pressed:ring-line; }
  .pill { @apply inline-flex h-8 shrink-0 items-center gap-2 rounded-full border border-line px-3 text-[12.5px] font-medium text-muted transition hover:border-line-strong hover:text-fg aria-selected:border-fg aria-selected:bg-fg aria-selected:text-canvas aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-canvas; }
  .pill-count { @apply rounded-full bg-fg/[.06] px-1.5 text-[11px] leading-[18px] tabular-nums; }

  /* Alerts */
  .alert { @apply flex gap-3 rounded-lg border p-3.5 text-[13px]; }
  .alert-title { @apply font-semibold; }
  .alert-body { @apply mt-0.5 leading-6 text-muted; }
  .alert-success { @apply border-success/25 bg-success/[.07]; }
  .alert-warning { @apply border-warning/30 bg-warning/[.08]; }
  .alert-danger { @apply border-danger/25 bg-danger/[.07]; }
  .alert-info { @apply border-info/25 bg-info/[.07]; }

  /* Tables */
  .table { @apply w-full text-[13px]; }
  .table th { @apply border-y border-line bg-canvas/60 px-4 py-2.5 text-start text-[12px] font-medium whitespace-nowrap text-muted; }
  .table td { @apply border-b border-line px-4 py-3 align-middle; }
  .table tbody tr { @apply transition-colors hover:bg-fg/[.025]; }
  .table tbody tr:last-child td { @apply border-b-0; }
  .table-compact td { @apply py-2; }
  .th-sort { @apply inline-flex items-center gap-1 transition hover:text-fg; }

  /* Overlays */
  .overlay { @apply fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center; }
  .overlay-backdrop { @apply absolute inset-0 bg-black/45 backdrop-blur-sm; }
  .modal { @apply relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col rounded-xl border border-line bg-elevated shadow-pop; }
  .modal-header { @apply flex items-start justify-between gap-4 border-b border-line px-5 py-4; }
  .modal-title { @apply text-[15px] font-semibold; }
  .modal-body { @apply flex-1 overflow-y-auto p-5; }
  .modal-footer { @apply flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3.5; }
  .drawer-wrap { @apply fixed inset-0 z-[60]; }
  .drawer { @apply absolute inset-y-0 end-0 flex w-full max-w-md flex-col border-s border-line bg-elevated shadow-pop; }

  /* Progress, empty states, misc */
  .progress { @apply h-1.5 overflow-hidden rounded-full bg-line; }
  .progress-bar { @apply h-full rounded-full bg-primary transition-all duration-500; }
  .empty { @apply flex flex-col items-center px-6 py-14 text-center; }
  .empty-icon { @apply grid size-14 place-items-center rounded-2xl bg-fg/5 text-[28px] text-subtle; }
  .empty-title { @apply mt-4 text-[15px] font-semibold; }
  .empty-text { @apply mt-1 max-w-sm text-[13px] leading-6 text-muted; }
  .divider { @apply h-px bg-line; }
  .dl { @apply divide-y divide-line text-[13px]; }
  .dl > div { @apply flex items-start justify-between gap-4 py-2.5; }
  .dl dt { @apply shrink-0 text-muted; }
  .dl dd { @apply min-w-0 text-end font-medium; }
  .stat-label { @apply text-[13px] text-muted; }
  .stat-value { @apply text-[24px] leading-none font-bold tracking-tight tabular-nums; }
  .dropzone { @apply flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line-strong bg-canvas/50 px-6 py-8 text-center transition; }
  .dropzone.is-over { @apply border-primary bg-primary/5; }
}
`;

  var style = document.createElement('style');
  style.setAttribute('type', 'text/tailwindcss');
  style.id = 'arman-theme';
  style.textContent = css;
  document.head.appendChild(style);
})();
