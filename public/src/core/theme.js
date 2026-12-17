// Light and dark themes. The choice is remembered per browser; without one, the device setting
// decides. index.html applies it before first paint so there is never a flash of the wrong theme.
const KEY = 'ff.theme';
const META = { light: '#053E91', dark: '#0B1026' };

export const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
export const themeIcon = () => (currentTheme() === 'dark' ? 'sun' : 'moon');
export const themeLabel = () => (currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

export function setTheme(theme) {
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[theme]);
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  clearTimeout(setTheme.t);
  setTheme.t = setTimeout(() => root.classList.remove('theme-switching'), 450);
}

export const toggleTheme = () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
