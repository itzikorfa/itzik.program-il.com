// Browser side of the theme switcher. The saved choice is applied before first paint by the inline
// script in src/layouts/Terminal.astro; this file handles changing it (picker and the console's `theme`).
import { THEMES, DEFAULT_THEME, THEME_KEY, findTheme } from '../lib/themes';

export function currentTheme(): string {
  return findTheme(document.documentElement.dataset.theme)?.id ?? DEFAULT_THEME;
}

export function applyTheme(id: string): boolean {
  const theme = findTheme(id);
  if (!theme) return false;
  document.documentElement.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);
  try { localStorage.setItem(THEME_KEY, theme.id); } catch { /* storage blocked: the choice lasts this page only */ }
  document.dispatchEvent(new CustomEvent('themechange', { detail: theme.id }));
  return true;
}

export function initThemePicker() {
  const root = document.querySelector<HTMLElement>('[data-theme-picker]');
  if (!root) return;
  const toggle = root.querySelector<HTMLButtonElement>('.theme-toggle')!;
  const panel = root.querySelector<HTMLElement>('.theme-panel')!;
  if (typeof panel.showPopover !== 'function') return; // very old browser: no picker (the console still works)

  const place = () => {
    const r = toggle.getBoundingClientRect();
    panel.style.top = `${Math.round(r.bottom + 6)}px`;
    panel.style.right = `${Math.max(8, Math.round(window.innerWidth - r.right))}px`;
  };
  const sync = () => {
    const id = currentTheme();
    panel.querySelectorAll<HTMLButtonElement>('button[data-theme-id]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.themeId === id)));
  };

  panel.addEventListener('beforetoggle', (e) => {
    const open = (e as ToggleEvent).newState === 'open';
    if (open) { place(); sync(); }
    toggle.setAttribute('aria-expanded', String(open));
  });
  panel.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-theme-id]');
    if (b) applyTheme(b.dataset.themeId!);
  });
  window.addEventListener('resize', () => { if (panel.matches(':popover-open')) place(); });
  document.addEventListener('themechange', sync);
  sync();
  root.hidden = false;
}

export { THEMES };
