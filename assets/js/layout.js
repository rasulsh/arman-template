/* =========================================================================
   Arman: shared app layout.
   Renders the sidebar, header, command palette and footer from ONE menu
   definition into empty mount points, synchronously, before Alpine starts.

   Page contract:
     <body data-page="products">
       <aside id="app-sidebar"></aside>
       <div id="app-main">
         <header id="app-header"></header>
         <main id="main" class="page">…</main>
       </div>
       <script src="assets/js/app.js"></script>
       <script src="assets/js/layout.js"></script>
       <script> page code </script>
     </body>

   To add a page: add an item with `page` (matches body[data-page]) and
   `href` to MENU below. The sidebar, breadcrumb and command palette pick it up.
   ========================================================================= */

const MENU = [
  { section: 'اصلی', items: [
    { id: 'dashboard', label: 'داشبورد', icon: 'layout-dashboard', href: 'index.html', page: 'dashboard' },
    { id: 'products', label: 'مدیریت محصولات', icon: 'package', children: [
      { id: 'products-list', label: 'فهرست محصولات', href: 'products.html', page: 'products' },
      { id: 'products-new', label: 'افزودن و ویرایش محصول', href: 'product-edit.html', page: 'product-edit' },
      { id: 'products-cats', label: 'دسته‌بندی‌ها', children: [
        { id: 'cats-main', label: 'دسته‌های اصلی' },
        { id: 'cats-sub', label: 'زیردسته‌ها' },
        { id: 'cats-order', label: 'درخت دسته‌ها و منو', href: 'menu-builder.html', page: 'menu-builder' },
      ]},
      { id: 'products-attrs', label: 'ویژگی‌ها و برندها', children: [
        { id: 'attrs-list', label: 'ویژگی‌ها' },
        { id: 'attrs-groups', label: 'گروه‌های ویژگی' },
        { id: 'attrs-brands', label: 'برندها' },
      ]},
      { id: 'products-stock', label: 'موجودی انبار', badge: '12', tone: 'warning' },
    ]},
    { id: 'customers', label: 'مشتریان', icon: 'users', children: [
      { id: 'customers-list', label: 'فهرست مشتریان' },
      { id: 'customers-profile', label: 'پروفایل مشتری', href: 'customer.html', page: 'customer' },
      { id: 'customers-groups', label: 'گروه‌های مشتری' },
      { id: 'customers-reviews', label: 'نظرات و امتیازها', badge: '5', tone: 'info' },
    ]},
  ]},
  { section: 'فروش و تحلیل', items: [
    { id: 'orders', label: 'سفارشات و مالی', icon: 'receipt', badge: '8', tone: 'error', children: [
      { id: 'orders-all', label: 'همه‌ی سفارش‌ها' },
      { id: 'orders-detail', label: 'جزئیات سفارش', href: 'order.html', page: 'order' },
      { id: 'orders-pending', label: 'سفارش‌های در انتظار', badge: '8', tone: 'error' },
      { id: 'orders-finance', label: 'مالی و حسابداری', children: [
        { id: 'fin-invoices', label: 'فاکتورها', href: 'invoice.html', page: 'invoice' },
        { id: 'fin-transactions', label: 'تراکنش‌ها' },
        { id: 'fin-settlements', label: 'تسویه‌حساب‌ها' },
      ]},
      { id: 'orders-returns', label: 'مرجوعی‌ها' },
    ]},
    { id: 'reports', label: 'گزارش‌ها و تحلیل‌ها', icon: 'chart-bar', children: [
      { id: 'reports-sales', label: 'گزارش فروش', children: [
        { id: 'sales-overview', label: 'گزارش جامع فروش', href: 'reports.html', page: 'reports' },
        { id: 'sales-monthly', label: 'فروش ماهانه' },
        { id: 'sales-category', label: 'بر اساس دسته‌بندی' },
      ]},
      { id: 'reports-behavior', label: 'رفتار کاربران' },
      { id: 'reports-stock', label: 'گزارش انبار' },
    ]},
    { id: 'marketing', label: 'بازاریابی', icon: 'speakerphone', children: [
      { id: 'mkt-coupons', label: 'کدهای تخفیف' },
      { id: 'mkt-campaigns', label: 'کمپین‌ها' },
      { id: 'mkt-newsletter', label: 'خبرنامه' },
    ]},
  ]},
  { section: 'ابزارها', items: [
    { id: 'tickets', label: 'تیکت‌های پشتیبانی', icon: 'lifebuoy', href: 'tickets.html', page: 'tickets', badge: '4', tone: 'info' },
    { id: 'media', label: 'کتابخانه‌ی رسانه', icon: 'photo', href: 'media.html', page: 'media' },
    { id: 'calendar', label: 'تقویم', icon: 'calendar-event', href: 'calendar.html', page: 'calendar' },
    { id: 'kanban', label: 'تخته‌ی وظایف', icon: 'layout-kanban', href: 'kanban.html', page: 'kanban' },
  ]},
  { section: 'سیستم', items: [
    { id: 'settings', label: 'تنظیمات سیستم', icon: 'settings', children: [
      { id: 'set-general', label: 'تنظیمات عمومی', href: 'settings.html', page: 'settings' },
      { id: 'set-access', label: 'کاربران و دسترسی‌ها', children: [
        { id: 'access-admins', label: 'مدیران' },
        { id: 'access-roles', label: 'نقش‌ها و مجوزها', href: 'roles.html', page: 'roles' },
        { id: 'access-logs', label: 'گزارش ورودها' },
      ]},
      { id: 'set-payment', label: 'درگاه‌های پرداخت', href: 'settings.html#payments' },
      { id: 'set-shipping', label: 'روش‌های ارسال', href: 'settings.html#shipping' },
      { id: 'set-wizard', label: 'راه‌اندازی فروشگاه', href: 'wizard.html', page: 'wizard' },
    ]},
    { id: 'help', label: 'راهنما', icon: 'help-circle' },
  ]},
  { section: 'صفحات قالب', items: [
    { id: 'style-guide', label: 'راهنمای طراحی', icon: 'palette', href: 'style-guide.html', page: 'style-guide' },
    { id: 'states', label: 'حالت‌های خالی و خطا', icon: 'mood-empty', href: 'empty-states.html', page: 'empty-states' },
    { id: 'auth', label: 'احراز هویت', icon: 'lock', children: [
      { id: 'auth-login', label: 'ورود', href: 'login.html' },
      { id: 'auth-forgot', label: 'بازیابی رمز عبور', href: 'forgot-password.html' },
      { id: 'auth-2fa', label: 'تأیید دومرحله‌ای', href: 'two-factor.html' },
    ]},
    { id: 'errors', label: 'صفحه‌های خطا', icon: 'alert-octagon', children: [
      { id: 'err-404', label: 'خطای 404: صفحه پیدا نشد', href: '404.html' },
      { id: 'err-500', label: 'خطای 500: خطای سرور', href: '500.html' },
      { id: 'err-maint', label: 'در حال به‌روزرسانی', href: 'maintenance.html' },
    ]},
  ]},
];

const LAYOUT = (() => {
  /* ---------- Resolve the active item from body[data-page] ---------- */
  const pageId = document.body.dataset.page || '';
  let active = null, trail = [], crumbs = [];
  const walk = (items, ancestors) => items.forEach((it) => {
    if (active) return;
    if (it.page && it.page === pageId) { active = it; trail = [...ancestors.map((a) => a.id), it.id]; crumbs = [...ancestors, it]; return; }
    if (it.children) walk(it.children, [...ancestors, it]);
  });
  MENU.forEach((g) => walk(g.items, []));

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const crumbTitle = document.body.dataset.crumb; // optional extra crumb (e.g. record name)

  /* ---------- Sidebar ---------- */
  const sidebar = `
  <aside id="app-sidebar" class="sb fixed inset-y-0 start-0 z-50 flex w-[260px] flex-col border-e border-line bg-surface transition-all duration-300 ease-out lg:w-[var(--sb-w)] lg:translate-x-0"
         :class="mobileOpen ? 'translate-x-0 shadow-pop' : 'translate-x-full'"
         :data-mini="mini ? 'true' : 'false'"
         x-trap="mobileOpen && !isDesktop" @keydown.escape="mobileOpen = false"
         aria-label="نوار کناری">
    <div class="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5 sb-link">
      <a href="index.html" class="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-fg" aria-label="آرمان، صفحه‌ی اصلی">
        <i class="ti ti-layout-grid text-[19px]"></i>
      </a>
      <div class="sb-label min-w-0 flex-1 leading-tight">
        <p class="truncate text-[14.5px] font-bold">آرمان</p>
        <p class="text-[11px] text-subtle">پنل فروشگاه · نسخه <span dir="ltr" class="tabular-nums">1.0.0</span></p>
      </div>
      <button type="button" class="icon-btn size-8 lg:hidden" @click="mobileOpen = false" aria-label="بستن منو">
        <i class="ti ti-x text-lg"></i>
      </button>
    </div>

    <nav class="sb-nav flex-1 overflow-y-auto overflow-x-hidden px-3 py-4" aria-label="منوی اصلی">
      <template x-for="group in menu" :key="group.section">
        <div class="mb-5 last:mb-0">
          <p class="mb-2 px-3 text-[11px] font-semibold tracking-normal text-subtle">
            <span class="sb-section-text" x-text="group.section"></span>
            <span class="sb-section-line mx-auto hidden h-px w-6 bg-line"></span>
          </p>
          <ul class="space-y-0.5">
            <template x-for="item in group.items" :key="item.id">
              <li class="sb-item relative">
                <a :href="item.children ? '#' : (item.href || '#')"
                   class="sb-link relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                   :class="active === item.id
                            ? 'bg-primary/10 text-primary font-semibold'
                            : (trail.includes(item.id) ? 'text-fg font-medium hover:bg-fg/5' : 'text-muted hover:bg-fg/5 hover:text-fg')"
                   :aria-expanded="item.children ? String(!!open[item.id]) : null"
                   :aria-current="active === item.id ? 'page' : null"
                   :aria-label="mini ? item.label : null"
                   @click="item.children ? ($event.preventDefault(), toggle(item, group.items)) : go($event, item)">
                  <span x-show="active === item.id" class="absolute inset-y-2 -start-3 w-[3px] rounded-e-full bg-primary"></span>
                  <i class="ti shrink-0 text-[20px]" :class="'ti-' + item.icon"></i>
                  <span class="sb-label flex-1 truncate" x-text="item.label"></span>
                  <template x-if="item.badge">
                    <span class="sb-badge rounded-md px-1.5 text-[11px] font-semibold leading-5 tabular-nums" :class="tones[item.tone || 'primary'].badge" x-text="item.badge"></span>
                  </template>
                  <template x-if="item.badge">
                    <span class="sb-dot absolute top-2 end-4 size-2 rounded-full ring-2 ring-surface" :class="tones[item.tone || 'primary'].bg"></span>
                  </template>
                  <i x-show="item.children" class="sb-chevron ti ti-chevron-down text-[15px] text-subtle transition-transform duration-200" :class="open[item.id] && 'rotate-180'"></i>
                </a>
                <span class="sb-tip pointer-events-none absolute top-1/2 start-full z-50 ms-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-fg px-2.5 py-1 text-[12px] font-medium text-canvas shadow-pop" x-text="item.label"></span>

                <template x-if="item.children">
                  <ul class="sb-sub ms-[21px] space-y-0.5 border-s border-line ps-3 pt-1" x-show="open[item.id]" x-collapse>
                    <template x-for="sub in item.children" :key="sub.id">
                      <li>
                        <a :href="sub.children ? '#' : (sub.href || '#')"
                           class="flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                           :class="active === sub.id
                                    ? 'bg-primary/10 text-primary font-medium'
                                    : (trail.includes(sub.id) ? 'text-fg font-medium hover:bg-fg/5' : 'text-muted hover:bg-fg/5 hover:text-fg')"
                           :aria-expanded="sub.children ? String(!!open[sub.id]) : null"
                           :aria-current="active === sub.id ? 'page' : null"
                           @click="sub.children ? ($event.preventDefault(), toggle(sub, item.children)) : go($event, sub)">
                          <span class="flex-1 truncate" x-text="sub.label"></span>
                          <template x-if="sub.badge">
                            <span class="rounded-md px-1.5 text-[11px] font-semibold leading-5 tabular-nums" :class="tones[sub.tone || 'primary'].badge" x-text="sub.badge"></span>
                          </template>
                          <i x-show="sub.children" class="ti ti-chevron-down text-[14px] text-subtle transition-transform duration-200" :class="open[sub.id] && 'rotate-180'"></i>
                        </a>
                        <template x-if="sub.children">
                          <ul class="ms-2.5 space-y-0.5 py-1 ps-2" x-show="open[sub.id]" x-collapse>
                            <template x-for="leaf in sub.children" :key="leaf.id">
                              <li>
                                <a :href="leaf.href || '#'"
                                   class="flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[12.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                   :class="active === leaf.id ? 'text-primary font-medium bg-primary/[.06]' : 'text-muted hover:text-fg hover:bg-fg/5'"
                                   :aria-current="active === leaf.id ? 'page' : null"
                                   @click="go($event, leaf)">
                                  <span class="size-1.5 shrink-0 rounded-full transition-colors" :class="active === leaf.id ? 'bg-primary' : 'bg-line-strong'"></span>
                                  <span class="truncate" x-text="leaf.label"></span>
                                </a>
                              </li>
                            </template>
                          </ul>
                        </template>
                      </li>
                    </template>
                  </ul>
                </template>
              </li>
            </template>
          </ul>
        </div>
      </template>
    </nav>

    <div class="sb-hide shrink-0 border-t border-line p-4">
      <div class="rounded-lg border border-line bg-canvas p-3">
        <div class="flex items-center justify-between text-[12px]">
          <span class="font-medium">فضای ذخیره‌سازی</span>
          <span class="text-muted tabular-nums" dir="ltr">18.4 / 25 GB</span>
        </div>
        <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow="74" aria-valuemin="0" aria-valuemax="100" aria-label="فضای مصرف‌شده">
          <div class="h-full w-[74%] rounded-full bg-primary"></div>
        </div>
        <p class="mt-2 text-[11.5px] text-subtle">آخرین پشتیبان: امروز، <span class="tabular-nums">03:00</span></p>
      </div>
    </div>
  </aside>`;

  /* ---------- Breadcrumb ---------- */
  const crumbItems = crumbs.map((c, i) => {
    const last = i === crumbs.length - 1 && !crumbTitle;
    const sep = '<li class="text-subtle" aria-hidden="true"><i class="ti ti-chevron-left text-[14px]"></i></li>';
    if (last) return sep + `<li aria-current="page" class="truncate font-medium text-fg">${esc(c.label)}</li>`;
    return sep + (c.href ? `<li><a href="${c.href}" class="text-muted transition hover:text-fg">${esc(c.label)}</a></li>` : `<li class="whitespace-nowrap text-muted">${esc(c.label)}</li>`);
  }).join('') + (crumbTitle ? `<li class="text-subtle" aria-hidden="true"><i class="ti ti-chevron-left text-[14px]"></i></li><li aria-current="page" class="truncate font-medium text-fg">${esc(crumbTitle)}</li>` : '');

  /* ---------- Header ---------- */
  const header = `
  <header id="app-header" class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-6">
    <button type="button" class="icon-btn" @click="toggleSidebar()" :aria-label="isDesktop ? (collapsed ? 'باز کردن نوار کناری' : 'جمع کردن نوار کناری') : 'باز کردن منو'" :aria-expanded="String(isDesktop ? !collapsed : mobileOpen)">
      <i class="ti ti-menu-2 text-[20px] lg:hidden"></i>
      <i class="ti hidden text-[20px] lg:inline" :class="collapsed ? 'ti-layout-sidebar-right-expand' : 'ti-layout-sidebar-right-collapse'"></i>
    </button>

    <nav aria-label="مسیر صفحه" class="hidden min-w-0 md:block">
      <ol class="flex min-w-0 items-center gap-1.5 overflow-hidden text-[13px] whitespace-nowrap">
        <li><a href="index.html" class="flex items-center gap-1.5 text-muted transition hover:text-fg"><i class="ti ti-home text-[16px]"></i>خانه</a></li>
        ${crumbItems}
      </ol>
    </nav>

    <div class="ms-auto flex items-center gap-1.5">
      <button type="button" @click="openPalette()"
              class="hidden h-9 w-52 shrink-0 items-center gap-2 rounded-lg border xl:w-64 border-line bg-canvas px-3 text-[13px] text-subtle transition hover:border-line-strong sm:flex" aria-label="جستجو در پنل" aria-keyshortcuts="Control+K Meta+K">
        <i class="ti ti-search text-[17px]"></i>
        <span class="flex-1 text-start">جستجو در پنل…</span>
        <span class="flex items-center gap-1" dir="ltr"><kbd class="kbd" x-text="modKey"></kbd><kbd class="kbd">K</kbd></span>
      </button>
      <button type="button" class="icon-btn sm:hidden" @click="openPalette()" aria-label="جستجو"><i class="ti ti-search text-[20px]"></i></button>

      <button type="button" class="icon-btn" @click="$store.theme.toggle()" :aria-label="$store.theme.dark ? 'حالت روشن' : 'حالت تاریک'">
        <i class="ti text-[20px]" :class="$store.theme.dark ? 'ti-sun' : 'ti-moon'"></i>
      </button>

      <div class="relative" x-data="{ open: false }" @click.outside="open = false" @keydown.escape="open = false">
        <button type="button" class="icon-btn" @click="open = !open" :aria-expanded="String(open)" aria-haspopup="true" aria-label="اعلان‌ها">
          <i class="ti ti-bell text-[20px]"></i>
          <span x-show="unreadCount" class="absolute top-1.5 end-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-surface tabular-nums dark:text-canvas" x-text="unreadCount"></span>
        </button>
        <div x-show="open" x-cloak x-transition.origin.top.left class="menu-panel end-0 w-[340px] max-w-[calc(100vw-2rem)] p-0">
          <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p class="text-[14px] font-semibold">اعلان‌ها</p>
            <button type="button" class="text-[12px] font-medium text-primary hover:underline" @click="notifications.forEach(n => n.unread = false)">علامت‌گذاری همه به‌عنوان خوانده‌شده</button>
          </div>
          <ul class="max-h-80 overflow-y-auto p-1.5">
            <template x-for="n in notifications" :key="n.id">
              <li>
                <a :href="n.href" @click="n.unread = false" class="flex gap-3 rounded-lg p-2.5 transition hover:bg-fg/5">
                  <span class="grid size-9 shrink-0 place-items-center rounded-lg" :class="tones[n.tone].soft"><i class="ti text-[18px]" :class="'ti-' + n.icon"></i></span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[13px] leading-6" :class="n.unread ? 'font-semibold text-fg' : 'text-muted'" x-text="n.title"></span>
                    <span class="block text-[11.5px] text-subtle" x-text="n.time"></span>
                  </span>
                  <span x-show="n.unread" class="mt-2 size-2 shrink-0 rounded-full bg-primary"></span>
                </a>
              </li>
            </template>
          </ul>
          <div class="border-t border-line p-1.5">
            <a href="#" class="menu-item justify-center text-[12.5px] font-medium text-muted">مشاهده‌ی همه‌ی اعلان‌ها</a>
          </div>
        </div>
      </div>

      <span class="mx-1 hidden h-6 w-px bg-line sm:block"></span>

      <div class="relative" x-data="{ open: false }" @click.outside="open = false" @keydown.escape="open = false">
        <button type="button" @click="open = !open" :aria-expanded="String(open)" aria-haspopup="true" aria-label="منوی حساب کاربری"
                class="flex items-center gap-2.5 rounded-lg p-1 transition hover:bg-fg/5 sm:pe-2 outline-none focus-visible:ring-4 focus-visible:ring-primary/20">
          <span class="grid size-8 place-items-center rounded-full bg-linear-to-br from-primary to-info text-[13px] font-bold text-white">ع</span>
          <span class="hidden text-start leading-tight whitespace-nowrap sm:block">
            <span class="block text-[13px] font-semibold">علی رضایی</span>
            <span class="block text-[11px] text-subtle">مدیر کل</span>
          </span>
          <i class="ti ti-chevron-down hidden text-[14px] text-subtle sm:block"></i>
        </button>
        <div x-show="open" x-cloak x-transition.origin.top.left class="menu-panel end-0 w-60">
          <div class="mb-1 border-b border-line px-2.5 pt-1.5 pb-3">
            <p class="text-[13.5px] font-semibold">علی رضایی</p>
            <p class="mt-0.5 text-start text-[12px] text-subtle"><span dir="ltr">ali.rezaei@example.com</span></p>
          </div>
          <a href="settings.html#account" class="menu-item"><i class="ti ti-user text-[18px] text-muted"></i>پروفایل من</a>
          <a href="settings.html" class="menu-item"><i class="ti ti-settings text-[18px] text-muted"></i>تنظیمات حساب</a>
          <a href="invoice.html" class="menu-item"><i class="ti ti-receipt text-[18px] text-muted"></i>صورت‌حساب‌ها</a>
          <a href="tickets.html" class="menu-item"><i class="ti ti-help-circle text-[18px] text-muted"></i>راهنما و پشتیبانی</a>
          <div class="menu-sep"></div>
          <a href="login.html" class="menu-item menu-item-danger"><i class="ti ti-logout text-[18px]"></i>خروج از حساب</a>
        </div>
      </div>
    </div>
  </header>`;

  /* ---------- Footer ---------- */
  const footer = `
  <footer id="app-footer" class="border-t border-line px-6 py-4 text-[12px] text-subtle">
    <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
      <p>© <span class="tabular-nums">1405</span> آرمان · همه‌ی حقوق محفوظ است.</p>
      <p class="flex items-center gap-3"><a href="README.md" class="hover:text-fg">مستندات</a><a href="tickets.html" class="hover:text-fg">پشتیبانی</a><span dir="ltr" class="tabular-nums">v1.0.0</span></p>
    </div>
  </footer>`;

  /* ---------- Command palette + mobile backdrop + skip link ---------- */
  const extras = `
  <div x-show="mobileOpen" x-cloak x-transition.opacity.duration.200ms
       class="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden" @click="mobileOpen = false"></div>

  <div x-show="paletteOpen" x-cloak class="fixed inset-0 z-[75] flex items-start justify-center p-4 pt-[12vh]" @keydown.escape="paletteOpen = false">
    <div x-show="paletteOpen" x-transition.opacity class="absolute inset-0 bg-black/45 backdrop-blur-sm" @click="paletteOpen = false"></div>
    <div x-show="paletteOpen" x-trap.noscroll="paletteOpen"
         x-transition:enter="transition ease-out duration-150" x-transition:enter-start="opacity-0 scale-[.97] -translate-y-1" x-transition:enter-end="opacity-100 scale-100 translate-y-0"
         class="relative w-full max-w-xl overflow-hidden rounded-xl border border-line bg-elevated shadow-pop" role="dialog" aria-modal="true" aria-label="جستجوی سریع">
      <div class="flex items-center gap-3 border-b border-line px-4">
        <i class="ti ti-search text-[19px] text-subtle"></i>
        <input x-ref="pq" x-model="pq" @input="sel = 0" @keydown.down.prevent="moveSel(1)" @keydown.up.prevent="moveSel(-1)" @keydown.enter.prevent="results[sel] && run(results[sel])"
               class="h-14 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-subtle" placeholder="جستجوی صفحه، بخش یا دستور…" aria-label="عبارت جستجو"
               role="combobox" aria-expanded="true" aria-controls="palette-list" :aria-activedescendant="results[sel] ? 'pal-' + sel : null">
        <kbd class="kbd">Esc</kbd>
      </div>
      <ul id="palette-list" x-ref="plist" class="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="نتایج">
        <template x-for="(r, i) in results" :key="r.id">
          <li role="presentation">
            <p x-show="i === 0 || results[i - 1].group !== r.group" class="px-2.5 pt-2 pb-1.5 text-[11.5px] font-medium text-subtle" x-text="r.group"></p>
            <button type="button" :id="'pal-' + i" class="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-start text-[13.5px] transition"
                    :class="sel === i ? 'bg-primary/10 text-fg' : 'text-fg'" @mouseenter="sel = i" @click="run(r)" role="option" :aria-selected="String(sel === i)" tabindex="-1">
              <span class="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface" :class="sel === i ? 'text-primary' : 'text-muted'">
                <i class="ti text-[17px]" :class="'ti-' + r.icon"></i>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate" x-text="r.label"></span>
                <span x-show="r.path" class="block truncate text-[11.5px] text-subtle" x-text="r.path"></span>
              </span>
              <i x-show="sel === i" class="ti ti-corner-down-left text-[16px] text-subtle"></i>
            </button>
          </li>
        </template>
        <li x-show="!results.length" class="px-3 py-10 text-center text-[13px] text-muted">نتیجه‌ای برای «<span x-text="pq"></span>» پیدا نشد.</li>
      </ul>
      <div class="flex items-center gap-4 border-t border-line bg-canvas/60 px-4 py-2.5 text-[11.5px] text-subtle">
        <span class="flex items-center gap-1.5"><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>جابه‌جایی</span>
        <span class="flex items-center gap-1.5"><kbd class="kbd">Enter</kbd>انتخاب</span>
        <span class="flex items-center gap-1.5"><kbd class="kbd">Esc</kbd>بستن</span>
      </div>
    </div>
  </div>`;

  /* ---------- Mount (synchronous, before Alpine starts) ---------- */
  const body = document.body;
  const sbMount = document.getElementById('app-sidebar');
  const hdMount = document.getElementById('app-header');
  const mainWrap = document.getElementById('app-main');
  if (sbMount) sbMount.outerHTML = sidebar;
  if (hdMount) hdMount.outerHTML = header;
  if (mainWrap) {
    mainWrap.classList.add('flex', 'min-h-screen', 'min-w-0', 'flex-col', 'transition-[margin]', 'duration-300', 'ease-out', 'lg:ms-[var(--sb-w)]');
    mainWrap.insertAdjacentHTML('beforeend', footer);
  }
  body.insertAdjacentHTML('afterbegin', '<a href="#main" class="sr-only z-[100] rounded-lg bg-primary px-4 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:start-3">رفتن به محتوای اصلی</a>');
  body.insertAdjacentHTML('beforeend', extras);
  body.setAttribute('x-data', 'shell');
  body.setAttribute(':style', "{ '--sb-w': mini ? '76px' : '260px' }");
  body.setAttribute('@keydown.window', 'hotkey($event)');
  body.classList.add('min-h-screen');

  return { activeId: active ? active.id : null, trail };
})();

/* ---------------------------------------------------------------------------
   Shell component (sidebar, palette, notifications)
   ------------------------------------------------------------------------- */
document.addEventListener('alpine:init', () => {
  Alpine.data('shell', () => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const open = {};
    LAYOUT.trail.slice(0, -1).forEach((id) => { open[id] = true; });
    return {
      menu: MENU,
      tones: TONES,
      collapsed: store.get('sb-collapsed') === '1',
      isDesktop: mq.matches,
      mobileOpen: false,
      open,
      active: LAYOUT.activeId,
      trail: LAYOUT.trail,
      paletteOpen: false,
      pq: '',
      sel: 0,
      modKey: /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl',
      notifications: [
        { id: 1, title: 'سفارش جدید PS-10482 ثبت شد', time: '5 دقیقه پیش', icon: 'shopping-cart', tone: 'success', unread: true, href: 'order.html' },
        { id: 2, title: 'پرداخت سفارش PS-10477 ناموفق بود', time: '18 دقیقه پیش', icon: 'credit-card-off', tone: 'error', unread: true, href: 'order.html' },
        { id: 3, title: 'موجودی 3 کالا به حد هشدار رسید', time: '42 دقیقه پیش', icon: 'package', tone: 'warning', unread: true, href: 'products.html' },
        { id: 4, title: 'پشتیبان‌گیری روزانه انجام شد', time: 'امروز، 03:00', icon: 'database', tone: 'info', unread: false, href: '#' },
      ],

      get mini() { return this.collapsed && this.isDesktop; },
      get unreadCount() { return this.notifications.filter((n) => n.unread).length; },
      get commands() {
        const out = [];
        const walk = (items, path, icon) => items.forEach((it) => {
          if (it.children) walk(it.children, [...path, it.label], it.icon || icon);
          else if (it.href) out.push({ id: it.id, group: 'صفحات', label: it.label, path: path.join(' / '), icon: it.icon || icon || 'file', href: it.href });
        });
        this.menu.forEach((g) => walk(g.items, [g.section], null));
        return [
          { id: 'cmd-product', group: 'دستورهای سریع', label: 'افزودن محصول جدید', icon: 'plus', href: 'product-edit.html' },
          { id: 'cmd-theme', group: 'دستورهای سریع', label: 'تغییر حالت روشن و تاریک', icon: 'contrast', run: () => Alpine.store('theme').toggle() },
          { id: 'cmd-sidebar', group: 'دستورهای سریع', label: 'جمع یا باز کردن نوار کناری', icon: 'layout-sidebar-right', run: () => this.toggleSidebar() },
          { id: 'cmd-ticket', group: 'دستورهای سریع', label: 'پاسخ به تیکت‌های باز', icon: 'message-reply', href: 'tickets.html' },
          { id: 'cmd-invoice', group: 'دستورهای سریع', label: 'چاپ آخرین فاکتور', icon: 'printer', href: 'invoice.html' },
          { id: 'cmd-logout', group: 'دستورهای سریع', label: 'خروج از حساب', icon: 'logout', href: 'login.html' },
          ...out,
        ];
      },
      get results() {
        const q = norm(this.pq.trim());
        return q ? this.commands.filter((c) => norm(c.label + ' ' + (c.path || '')).includes(q)) : this.commands;
      },

      init() {
        document.documentElement.classList.remove('sb-mini-init');
        mq.addEventListener('change', (e) => { this.isDesktop = e.matches; if (e.matches) this.mobileOpen = false; });
      },

      /* sidebar */
      toggleSidebar() {
        if (!this.isDesktop) { this.mobileOpen = !this.mobileOpen; return; }
        this.collapsed = !this.collapsed;
        store.set('sb-collapsed', this.collapsed ? '1' : '0');
        setTimeout(() => window.dispatchEvent(new Event('resize')), 320);
      },
      toggle(item, siblings) {
        if (this.mini) { this.collapsed = false; store.set('sb-collapsed', '0'); this.open[item.id] = true; return; }
        const next = !this.open[item.id];
        siblings.forEach((s) => { if (s.children) this.open[s.id] = false; });
        this.open[item.id] = next;
      },
      go(e, item) {
        if (!item.href) {
          e.preventDefault();
          notify('info', item.label, 'این بخش در قالب، صفحه‌ی نمونه ندارد.');
        }
      },

      /* command palette */
      hotkey(e) {
        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); this.paletteOpen ? (this.paletteOpen = false) : this.openPalette(); }
      },
      openPalette() {
        this.pq = ''; this.sel = 0; this.paletteOpen = true;
        this.$nextTick(() => this.$refs.pq && this.$refs.pq.focus());
      },
      moveSel(step) {
        const n = this.results.length; if (!n) return;
        this.sel = (this.sel + step + n) % n;
        this.$nextTick(() => { const el = document.getElementById('pal-' + this.sel); el && el.scrollIntoView({ block: 'nearest' }); });
      },
      run(r) {
        this.paletteOpen = false;
        if (r.run) { r.run(); return; }
        if (r.href) window.location.href = r.href;
      },
    };
  });
});
