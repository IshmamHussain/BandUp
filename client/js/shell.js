// App shell for authenticated student pages: Suminagashi slender left rail,
// calm washi/indigo topbar, and auth guard.
import { api } from './api.js';
import { initThemeToggles } from './theme.js';
import { toast } from './toast.js';
import { initSuminagashi } from './suminagashi.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: '/pages/dashboard.html',
    icon: '<path d="M3 12l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>' },
  { id: 'reading', label: 'Reading', href: '/pages/reading.html',
    icon: '<path d="M12 6.5C10 4.8 7.5 4 4 4v14c3.5 0 6 .8 8 2.5 2-1.7 4.5-2.5 8-2.5V4c-3.5 0-6 .8-8 2.5z"/><path d="M12 6.5V20.5"/>' },
  { id: 'listening', label: 'Listening', href: '/pages/listening.html',
    icon: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-5h3v3z"/><path d="M3 19a2 2 0 0 0 2 2h1v-5H3v3z"/>' },
  { id: 'vocabulary', label: 'Vocabulary', href: '/pages/vocabulary.html',
    icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>' },
  { id: 'writing', label: 'Writing', href: '/pages/writing.html',
    icon: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>' },
  { id: 'speaking', label: 'Speaking', href: '/pages/speaking.html',
    icon: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>' },
];

function iconSvg(paths, cls = 'w-4 h-4') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export async function initShell({ active, title }) {
  // ---- Auth guard: no session, no app ----
  let user;
  try {
    user = await api.me();
  } catch {
    window.location.href = '/pages/login.html';
    return new Promise(() => {});
  }

  document.title = `${title} · BandUp IELTS`;

  // ---- Suminagashi Left Rail Sidebar ----
  const aside = document.createElement('aside');
  aside.id = 'sidebar';
  aside.className =
    'fixed inset-y-0 left-0 z-50 w-64 -translate-x-full md:translate-x-0 transition-transform duration-300 ' +
    'bg-[#F7F6F2]/95 dark:bg-[#081222]/95 backdrop-blur-md border-r border-washi-400 dark:border-white/10 flex flex-col';
  aside.innerHTML = `
    <a href="${user.role === 'admin' ? '/pages/admin/dashboard.html' : '/pages/dashboard.html'}"
       class="flex flex-col items-center justify-center gap-2 px-6 py-6 border-b border-washi-400 dark:border-white/10 group">
      <div class="w-11 h-11 rounded-full border border-brand-700/80 dark:border-slate-200/80 p-1.5 bg-white/80 dark:bg-ink-900 grid place-items-center transition-transform group-hover:scale-105">
        <img src="/favicon.png" alt="BandUp" class="w-full h-full object-contain rounded-full">
      </div>
      <span class="font-display font-medium text-xs tracking-[0.26em] uppercase text-brand-700 dark:text-slate-100">BandUp</span>
    </a>

    <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto" aria-label="Main">
      ${NAV_ITEMS.map((item) => {
        const isActive = item.id === active;
        return `
        <a href="${item.href}" class="flex items-center gap-3.5 px-3 py-2 rounded-md text-xs font-display tracking-[0.14em] uppercase transition-colors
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

    <div class="px-5 py-4 border-t border-washi-400 dark:border-white/10 space-y-3">
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <span class="font-display text-[10px] tracking-[0.18em] uppercase text-washi-600 dark:text-slate-400">Current Flow</span>
          <span class="font-mono text-[10px] text-brand-700 dark:text-slate-300">${user.target_band ? `GOAL ${Number(user.target_band).toFixed(1)}` : 'IELTS'}</span>
        </div>
        <div class="relative h-14 rounded-md overflow-hidden border border-washi-400 dark:border-white/10 bg-[#F3F2EE] dark:bg-ink-950">
          <canvas id="sidebar-flow-canvas" class="w-full h-full block"></canvas>
        </div>
      </div>

      ${user.role === 'admin' ? `
      <a href="/pages/admin/dashboard.html" class="flex w-full items-center gap-3 px-2.5 py-2 rounded-md font-display text-xs tracking-[0.12em] uppercase
        text-brand-700 dark:text-slate-200 hover:bg-brand-700/5 dark:hover:bg-white/5 transition-colors">
        ${iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 'w-4 h-4')}
        Admin Panel
      </a>` : ''}

      <button id="logout-btn" class="flex w-full items-center gap-3 px-2.5 py-2 rounded-md font-display text-xs tracking-[0.12em] uppercase
        text-washi-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors">
        ${iconSvg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>', 'w-4 h-4')}
        Log out
      </button>
    </div>`;
  document.body.prepend(aside);

  initSuminagashi(aside.querySelector('#sidebar-flow-canvas'), { variant: 'mini', interactive: false });

  // ---- Mobile backdrop ----
  const backdrop = document.createElement('div');
  backdrop.className = 'fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-[2px] hidden md:hidden';
  backdrop.addEventListener('click', closeSidebar);
  document.body.appendChild(backdrop);

  function openSidebar() {
    aside.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  }
  function closeSidebar() {
    aside.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }

  // ---- Calm Washi Topbar ----
  const topbar = document.getElementById('topbar');
  const initial = (user.name || '?').trim().charAt(0).toUpperCase();
  topbar.className =
    'sticky top-0 z-30 h-16 flex items-center gap-3 px-4 sm:px-8 ' +
    'bg-[#F3F2EE]/88 dark:bg-[#060D1A]/88 backdrop-blur-md border-b border-washi-400 dark:border-white/10';
  topbar.innerHTML = `
    <button id="menu-btn" class="md:hidden p-2 -ml-2 rounded-md text-brand-700 dark:text-slate-200 hover:bg-brand-700/5 dark:hover:bg-white/5" aria-label="Open menu">
      ${iconSvg('<path d="M4 6h16M4 12h16M4 18h16"/>', 'w-5 h-5')}
    </button>
    <h1 class="font-display font-normal text-lg sm:text-xl tracking-tight text-brand-700 dark:text-slate-100">${title}</h1>
    <div class="ml-auto flex items-center gap-3">
      <span id="streak-chip" class="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono
        border border-washi-400 dark:border-white/15 bg-white/70 dark:bg-ink-900/80 text-brand-700 dark:text-slate-200" title="Study streak">
        <span class="w-1.5 h-1.5 rounded-full bg-brand-700 dark:bg-slate-200"></span>
        <span><span data-streak>${user.study_streak ?? 0}</span>d streak</span>
      </span>
      <button data-theme-toggle class="p-2 rounded-md border border-transparent hover:border-washi-400 dark:hover:border-white/15 text-washi-600 dark:text-slate-300 transition-colors" aria-label="Toggle theme">
        <span data-icon-moon>${iconSvg('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>', 'w-4 h-4')}</span>
        <span data-icon-sun class="hidden">${iconSvg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 'w-4 h-4')}</span>
      </button>
      <div class="grid place-items-center w-8 h-8 rounded-full bg-brand-700 dark:bg-slate-100 text-white dark:text-ink-950 font-display text-xs font-medium" title="${user.name}">${initial}</div>
    </div>`;

  topbar.querySelector('#menu-btn').addEventListener('click', openSidebar);
  aside.querySelector('#logout-btn').addEventListener('click', async () => {
    try {
      await api.logout();
      window.location.href = '/pages/login.html';
    } catch {
      toast('Could not log out. Please try again.', 'error');
    }
  });

  initThemeToggles();
  return user;
}
