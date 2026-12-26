import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEMES, DEFAULT_THEME, findTheme } from '../../src/lib/themes';

const css = readFileSync('src/styles/terminal.css', 'utf8');

/** The CSS variables of one theme: :root for the default, else its [data-theme] block. */
function palette(id: string): Record<string, string> {
  const re = id === DEFAULT_THEME ? /:root\s*\{([^}]*)\}/ : new RegExp(`\\[data-theme='${id}'\\]\\s*\\{([^}]*)\\}`);
  const block = css.match(re)?.[1];
  if (!block) throw new Error(`no CSS block for theme ${id}`);
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toLowerCase()]));
}

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const COLORS = ['bg', 'surface', 'border', 'text', 'muted', 'heading', 'prompt', 'path', 'link', 'accent', 'focus', 'danger'];
const TEXT = ['text', 'muted', 'heading', 'prompt', 'path', 'link', 'accent', 'danger'];

describe('themes', () => {
  it('the default is the first theme and ids are unique', () => {
    expect(THEMES[0].id).toBe(DEFAULT_THEME);
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });

  for (const t of THEMES) {
    describe(t.id, () => {
      const p = palette(t.id);

      it('defines every color', () => {
        for (const c of COLORS) expect(p[c], `--${c}`).toMatch(/^#[0-9a-f]{6}$/);
      });

      it('matches its swatch and theme-color', () => {
        expect(p.bg).toBe(t.bg);
        expect(t.swatch.map((s) => s.toLowerCase()).every((s) => Object.values(p).includes(s))).toBe(true);
      });

      it('text colors pass WCAG AA (4.5:1) on the page and on panels', () => {
        for (const c of TEXT) for (const bg of ['bg', 'surface']) {
          expect(contrast(p[c], p[bg]), `--${c} on --${bg}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      it('buttons (background --prompt, text --bg) are readable', () => {
        expect(contrast(p.prompt, p.bg)).toBeGreaterThanOrEqual(4.5);
      });
    });
  }

  it('findTheme is case-insensitive and rejects unknown names', () => {
    expect(findTheme('OCEAN')?.id).toBe('ocean');
    expect(findTheme('nope')).toBeUndefined();
    expect(findTheme(null)).toBeUndefined();
  });
});
