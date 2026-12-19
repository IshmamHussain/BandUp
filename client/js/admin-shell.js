// Admin shell: Suminagashi slender left rail, topbar, role guard.
import { adminApi } from './admin-api.js';
import { initThemeToggles } from './theme.js?v=3';
import { toast } from './toast.js';
import { mountAmbientSuminagashi } from './suminagashi.js?v=3';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', href: '/pages/admin/dashboard.html',
    icon: '<path d="M3 12l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>' },
  { id: 'reading', label: 'Reading', href: '/pages/admin/reading.html',
    icon: '<path d="M12 6.5C10 4.8 7.5 4 4 4v14c3.5 0 6 .8 8 2.5 2-1.7 4.5-2.5 8-2.5V4c-3.5 0-6 .8-8 2.5z"/><path d="M12 6.5V20.5"/>' },
  { id: 'listening', label: 'Listening', href: '/pages/admin/listening.html',
    icon: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-5h3v3z"/><path d="M3 19a2 2 0 0 0 2 2h1v-5H3v3z"/>' },
  { id: 'vocabulary', label: 'Vocabulary', href: '/pages/admin/vocabulary.html',
    icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>' },
  { id: 'writing', label: 'Writing', href: '/pages/admin/writing.html',
    icon: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>' },
  { id: 'speaking', label: 'Speaking', href: '/pages/admin/speaking.html',
    icon: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>' },
  { id: 'students', label: 'Students', href: '/pages/admin/students.html',
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' },
];

function iconSvg(paths, cls = 'w-4 h-4') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export async function initAdminShell({ active, title }) {
  mountAmbientSuminagashi(active);

  let user;
  try {
    user = await adminApi.me();
  } catch {
    window.location.replace('/pages/login.html');
    return new Promise(() => {});
  }

  if (user.role !== 'admin') {
    window.location.href = '/pages/dashboard.html';
    return new Promise(() => {});
  }

  document.title = `${title} · Admin · BandUp`;

  const aside = document.createElement('aside');
  aside.id = 'sidebar';
  aside.className =
    'fixed inset-y-0 left-0 z-50 w-64 -translate-x-full md:translate-x-0 transition-transform duration-200 ' +
    'bg-[#F7F6F2] dark:bg-[#081222] border-r border-washi-400 dark:border-white/10 flex flex-col';
  aside.innerHTML = `
    <a href="/pages/admin/dashboard.html" class="flex flex-col items-center justify-center gap-2 px-6 py-6 border-b border-washi-400 dark:border-white/10">
      <div class="w-11 h-11 rounded-full border border-brand-700/80 dark:border-slate-200/80 p-1.5 bg-white/80 dark:bg-ink-900 grid place-items-center">
        <img src="/favicon.png" alt="BandUp Admin" class="w-full h-full object-contain rounded-full">
      </div>
      <span class="font-display font-medium text-xs tracking-[0.24em] uppercase text-brand-700 dark:text-slate-100">BandUp Admin</span>
    </a>
    <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto" aria-label="Admin navigation">
      ${NAV_ITEMS.map((item) => {
        const isActive = item.id === active;
        return `
        <a href="${item.href}" class="flex items-center gap-3.5 px-3 py-2 rounded-md font-display text-xs tracking-[0.14em] uppercase transition-colors
           ${isActive
             ? 'text-brand-700 dark:text-white font-medium'
             : 'text-washi-600 dark:text-slate-400 hover:text-brand-700 dark:hover:text-slate-100'}">
          <span class="w-8 h-8 rounded-full grid place-items-center transition-colors shrink-0
            ${isActive
              ? 'bg-brand-700 text-white dark:bg-slate-100 dark:text-ink-950'
              : 'border border-washi-400 dark:border-white/15 text-washi-600 dark:text-slate-400'}">
            ${iconSvg(item.icon, 'w-3.5 h-3.5')}
          </span>
          <span>${item.label}</span>
        </a>`;
      }).join('')}
    </nav>
    <div class="px-4 py-4 border-t border-washi-400 dark:border-white/10 space-y-1">
      <a href="/pages/dashboard.html" class="flex items-center gap-3 px-3 py-2 rounded-md font-display text-xs tracking-[0.12em] uppercase
        text-washi-600 dark:text-slate-400 hover:text-brand-700 dark:hover:text-slate-100 transition-colors">
        ${iconSvg('<path d="M15 18l-6-6 6-6"/>')} Student View
      </a>
      <button id="logout-btn" class="flex w-full items-center gap-3 px-3 py-2 rounded-md font-display text-xs tracking-[0.12em] uppercase
        text-washi-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors">
        ${iconSvg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>')}
        Log out
      </button>
    </div>`;
  document.body.prepend(aside);

  const backdrop = document.createElement('div');
  backdrop.className = 'fixed inset-0 z-40 bg-ink-950/50 hidden md:hidden';
  backdrop.addEventListener('click', closeSidebar);
  document.body.appendChild(backdrop);

  function openSidebar() { aside.classList.remove('-translate-x-full'); backdrop.classList.remove('hidden'); }
  function closeSidebar() { aside.classList.add('-translate-x-full'); backdrop.classList.add('hidden'); }

  const topbar = document.getElementById('topbar');
  topbar.className =
    'sticky top-0 z-30 h-16 flex items-center gap-3 px-4 sm:px-8 ' +
    'bg-[#F3F2EE]/95 dark:bg-[#060D1A]/95 border-b border-washi-400 dark:border-white/10';
  topbar.innerHTML = `
    <button id="menu-btn" class="md:hidden p-2 -ml-2 rounded-md text-brand-700 dark:text-slate-200" aria-label="Open menu">
      ${iconSvg('<path d="M4 6h16M4 12h16M4 18h16"/>', 'w-5 h-5')}
    </button>
    <h1 class="font-display font-normal text-lg sm:text-xl tracking-tight text-brand-700 dark:text-slate-100">${title}</h1>
    <span class="ml-2 px-2 py-0.5 rounded font-display text-[10px] font-medium uppercase tracking-[0.16em] border border-brand-700/30 dark:border-slate-200/25 text-brand-700 dark:text-slate-200">Admin</span>
    <div class="ml-auto flex items-center gap-3">
      <button data-theme-toggle class="p-2 rounded-md border border-transparent hover:border-washi-400 dark:hover:border-white/15 text-washi-600 dark:text-slate-300" aria-label="Toggle theme">
        <span data-icon-moon>${iconSvg('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>', 'w-4 h-4')}</span>
        <span data-icon-sun class="hidden">${iconSvg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 'w-4 h-4')}</span>
      </button>
      <div class="grid place-items-center w-8 h-8 rounded-full bg-brand-700 dark:bg-slate-100 text-white dark:text-ink-950 font-display text-xs font-medium" title="${user.name}">
        ${(user.name || '?').trim().charAt(0).toUpperCase()}
      </div>
    </div>`;

  async function performLogout() {
    await adminApi.logout();
    window.location.replace('/pages/login.html');
  }

  topbar.querySelector('#menu-btn').addEventListener('click', openSidebar);
  aside.querySelector('#logout-btn').addEventListener('click', async () => {
    try {
      await performLogout();
    } catch {
      toast('Could not log out. Please try again.', 'error');
    }
  });

  // Belt-and-suspenders: if a browser ever restores this page from BFCache
  // after logout, immediately hide and redirect to login.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    adminApi.me().catch(() => {
      document.documentElement.style.visibility = 'hidden';
      window.location.replace('/pages/login.html');
    });
  });

  initThemeToggles();
  return user;
}
