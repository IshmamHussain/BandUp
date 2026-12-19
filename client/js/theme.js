// Dark/light theme. The <head> of every page contains a tiny inline script
// that applies the saved theme BEFORE first paint (prevents a white flash);
// this module handles instant, zero-animation toggling and keeps the theme
// synchronized across browser Back/Forward cache (BFCache) restores and tabs.

let listenersBound = false;

export function currentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function syncThemeFromStorage() {
  const saved = localStorage.getItem('theme');
  const shouldBeDark = saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', shouldBeDark);
  updateToggleIcons();
}

export function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.classList.toggle('dark', next === 'dark');
  localStorage.setItem('theme', next);
  updateToggleIcons();
}

function updateToggleIcons() {
  const dark = currentTheme() === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.querySelector('[data-icon-sun]')?.classList.toggle('hidden', !dark);
    btn.querySelector('[data-icon-moon]')?.classList.toggle('hidden', dark);
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  });
}

// Wire up every toggle button on the page and keep theme synced on BFCache/tab changes.
export function initThemeToggles() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    if (btn.dataset.themeBound === '1') return;
    btn.dataset.themeBound = '1';
    btn.addEventListener('click', toggleTheme);
  });

  syncThemeFromStorage();

  if (!listenersBound) {
    listenersBound = true;
    window.addEventListener('pageshow', () => syncThemeFromStorage());
    window.addEventListener('storage', (event) => {
      if (event.key === 'theme' || event.key === null) syncThemeFromStorage();
    });
  }
}
