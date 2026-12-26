// Color themes. The palettes themselves live in src/styles/terminal.css ([data-theme="<id>"] blocks);
// tests/unit/themes.test.ts checks every theme here has one and that its colors pass WCAG AA contrast.

export interface Theme {
  id: string;
  label: string;
  /** Page background: used for <meta name="theme-color"> and the swatch. */
  bg: string;
  /** Two signature colors for the swatch. */
  swatch: [string, string];
}

export const THEMES: Theme[] = [
  { id: 'night', label: 'night', bg: '#0d1117', swatch: ['#7ee787', '#ffa657'] },
  { id: 'synthwave', label: 'synthwave', bg: '#1a1033', swatch: ['#ff7edb', '#36f9f6'] },
  { id: 'ocean', label: 'ocean', bg: '#0b1d2a', swatch: ['#5eead4', '#ffcb6b'] },
  { id: 'sunset', label: 'sunset', bg: '#1f1218', swatch: ['#ff8fa3', '#ffd166'] },
  { id: 'amber', label: 'amber', bg: '#140d00', swatch: ['#ffb000', '#ffe099'] },
  { id: 'paper', label: 'paper', bg: '#fbfaf7', swatch: ['#116329', '#a04b00'] },
];

export const DEFAULT_THEME = 'night';
export const THEME_KEY = 'theme';

export function findTheme(id: string | null | undefined): Theme | undefined {
  if (!id) return undefined;
  return THEMES.find((t) => t.id === id.toLowerCase());
}
