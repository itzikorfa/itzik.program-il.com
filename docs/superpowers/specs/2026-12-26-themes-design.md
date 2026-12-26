# Color themes: Design (short)

Status: built 2026-12-26 at the owner's request ("a bit colorful, not only green on black, that the user can select").

## Decisions
- Six themes: **night** (the original, default), **synthwave**, **ocean**, **sunset**, **amber**, **paper** (light).
- Picked from a `theme` button at the end of the command bar (popover of swatches) or the console (`theme`, `theme <name>`).
- Choice saved in `localStorage` (`theme`) and applied by a tiny inline script in `<head>` before first paint (no flash).
  Unknown saved values are ignored. No JavaScript: the picker is hidden and the site shows night.

## Design
- `src/lib/themes.ts`: ids, labels, background (for `<meta name="theme-color">`) and swatch colors.
- `src/styles/terminal.css`: `:root` is night; each other theme is a `[data-theme='<id>']` block of the same variables.
  Hard-coded reds became `--danger`.
- `src/components/ThemePicker.astro` + `src/scripts/theme.ts`: popover (top layer, so the phone's scrolling command bar
  can't clip it), `aria-pressed` on the current theme, Esc / click outside closes.
- `tests/unit/themes.test.ts` fails if a theme is missing a color or any text color is under WCAG AA 4.5:1 on the page
  or panel background. `tests/e2e/theme.spec.ts` covers picker, console, persistence and fallbacks.

## Adding a theme
Add it to `THEMES` and a matching CSS block; the unit test tells you if a color is unreadable.
