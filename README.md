# Arman (آرمان): Persian RTL admin template

Arman is a static, right-to-left admin template for Persian-language products. It ships one working example of every common admin page and component: dashboards, CRUD screens, settings, auth, tools and error pages. The demo data is for an Iranian gaming store, with Jalali dates and prices in Toman.

There is no build step. Open any `.html` file directly (`file://`) or host the folder on GitHub Pages or any static server.

## Pages

| Page | What it shows |
| --- | --- |
| [index.html](index.html) | Dashboard: KPIs with sparklines, charts, orders table, activity, quick settings form |
| [style-guide.html](style-guide.html) | Design system reference with a scroll-spy table of contents |
| [products.html](products.html) | Advanced product table plus grid view, filters drawer, bulk actions |
| [product-edit.html](product-edit.html) | Tabbed product form: rich text, image upload/reorder, variants, SEO preview |
| [order.html](order.html) | Order details: items, totals, timeline, change-status modal, notes |
| [invoice.html](invoice.html) | Printable Iranian-style A4 invoice with the total in Persian words |
| [customer.html](customer.html) | Customer profile with tabs and a lifetime-value chart |
| [roles.html](roles.html) | Roles, permission matrix, admin users, audit log |
| [settings.html](settings.html) | Settings sections: general, account, security/2FA, notifications, payments, shipping, API keys, danger zone |
| [reports.html](reports.html) | Reports with Jalali range filter, five chart types, CSV export |
| [media.html](media.html) | Media manager: folders, drag & drop upload, preview drawer |
| [wizard.html](wizard.html) | Store setup wizard with per-step validation |
| [menu-builder.html](menu-builder.html) | Nested drag & drop menu/category tree with live preview |
| [tickets.html](tickets.html) | Support tickets: list, conversation, metadata sidebar |
| [calendar.html](calendar.html) | Jalali month calendar with events and agenda |
| [kanban.html](kanban.html) | Kanban board with drag & drop between columns |
| [empty-states.html](empty-states.html) | Empty, error, offline, no-permission and skeleton states |
| [login.html](login.html), [forgot-password.html](forgot-password.html), [two-factor.html](two-factor.html) | Authentication flows (no app layout) |
| [404.html](404.html), [500.html](500.html), [maintenance.html](maintenance.html) | Utility pages (no app layout) |

## Running

```bash
# Either open index.html in a browser, or serve the folder:
python3 -m http.server 8000
# then visit http://localhost:8000
```

## File structure

```
/
├── *.html                  # one file per page
├── assets/
│   ├── css/app.css         # design tokens (light/dark) and plain-CSS helpers
│   └── js/
│       ├── theme.js        # dark mode + sidebar state before paint; injects the shared Tailwind theme
│       ├── layout.js       # menu definition; renders sidebar, header, breadcrumb, command palette, footer
│       └── app.js          # helpers, Jalali utils, chart helpers, shared Alpine components
└── README.md
```

## How it fits together

- **Tokens** live only in `assets/css/app.css` as CSS variables (`--canvas`, `--surface`, `--fg`, `--primary`, `--chart-1` … plus radius and shadows), with a full `.dark` set.
- **Tailwind theme.** Tailwind CSS v4's browser build compiles any `<style type="text/tailwindcss">` it finds. `theme.js` creates that one block (the `@theme inline` mapping plus all `@layer components` classes such as `.card`, `.btn`, `.input` and `.badge`) and appends it to `<head>`. It runs synchronously, before the Tailwind script, so every page compiles the same theme. Load order in `<head>`: `app.css` → `theme.js` → Tailwind → deferred libraries → Alpine core last.
- **Layout.** App pages contain empty mount points (`#app-sidebar`, `#app-header` inside `#app-main`). `layout.js` replaces them synchronously at the end of `<body>`, before deferred Alpine starts. There is no `fetch()`, so it works on `file://`. `<body data-page="…">` selects the active menu item, auto-expands its parents and builds the breadcrumb.
- **Shared components** in `app.js`: toasts (`notify(type, title, msg)`), confirm dialog (`Arman.confirm({...})` returns a promise), `dropdown`, `combobox`, `multiselect`, `tagInput`, `datePicker` (Jalali, single or range), `otpInput`, `dualRange`, `money`, a table controller (`Arman.table`, which you combine with page logic via `Arman.compose`), `$copy`, CSV download, password strength, and chart helpers (`Charts.create/base/palette/tip`). Components that need markup use `data-ui="combobox"` (and similar) placeholders, which `app.js` fills before Alpine starts:

  ```html
  <div x-data="datePicker({ range: true })" x-model="filters.dates" data-ui="datepicker"></div>
  ```
- **Jalali dates.** `Jalali.toJalali/toGregorian/monthLength/format/parse/label` is a port of the jalaali algorithm, with no library. Display of real `Date` objects uses `Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn')`.

## Theming

- **Change the primary color:** edit `--primary` (and `--chart-1` if you want charts to match) in both `:root` and `.dark` in `assets/css/app.css`. Every `bg-primary`, `text-primary` and `ring-primary/20` utility follows.
- **Dark mode:** the `dark` class on `<html>`. `theme.js` applies the saved choice (`localStorage.theme`, falling back to the OS preference) before first paint. `$store.theme.toggle()` switches it and fires a `theme-changed` event. Charts created with `Charts.create(el, buildOptions)` rebuild their options from the CSS variables on that event. Quill is styled with the tokens, so it re-themes automatically.
- **Contrast:** a few light-theme colors (`--subtle`, `--success`, `--warning`, `--danger`, `--info`) are slightly darker than in the original prototype so small text meets WCAG AA. That includes text on the 10% tinted badges.

## Adding a page

1. Copy an existing page with the app layout (for example `customer.html`).
2. Set `<body data-page="my-page">`, the `<title>`, and the page `h1`.
3. Add a menu item in `assets/js/layout.js`, e.g. `{ id: 'my-page', label: 'صفحه‌ی من', icon: 'file', href: 'my-page.html', page: 'my-page' }`. The sidebar, breadcrumb and command palette pick it up.
4. Put page-only logic in a `<script>` at the bottom of the page. Move it to `app.js` once two pages need it.

## Libraries (CDN, pinned)

| Library | Version |
| --- | --- |
| Tailwind CSS browser build | `@tailwindcss/browser@4` |
| Alpine.js + plugins (collapse, focus, anchor, sort) | `3.x.x` |
| ApexCharts | `3.54.1` (chart pages only) |
| Quill | `2.0.3` (product editor only) |
| Tabler Icons webfont | `3.55.0` |
| Vazirmatn | Google Fonts |

## Conventions

- `lang="fa" dir="rtl"` and logical utilities (`ps-`, `me-`, `start-`, `border-s`, …).
- Latin digits with `tabular-nums`. Signed or symbol-bearing values (`+12.5%`, `#PS-10482`, `1405/09/11`) are wrapped in `<span dir="ltr">`.
- Email, URL, SKU, phone, API key and IBAN fields use `dir="ltr"`.
- Code comments and identifiers in English; UI text in Persian.
