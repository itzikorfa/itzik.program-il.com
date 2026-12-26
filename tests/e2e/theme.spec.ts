import { test, expect, type Page } from '@playwright/test';

const html = (page: Page) => page.locator('html');
const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page: Page) => page.getByRole('button', { name: 'theme' });
const choice = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Color theme' }).getByRole('button', { name });

test('night is the default', async ({ page }) => {
  await page.goto('/');
  await expect(html(page)).not.toHaveAttribute('data-theme');
  expect(await bg(page)).toBe('rgb(13, 17, 23)');
});

test('the picker changes the colors and remembers the choice', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(choice(page, 'night')).toHaveAttribute('aria-pressed', 'true');
  await choice(page, 'synthwave').click();
  await expect(html(page)).toHaveAttribute('data-theme', 'synthwave');
  await expect(choice(page, 'synthwave')).toHaveAttribute('aria-pressed', 'true');
  expect(await bg(page)).toBe('rgb(26, 16, 51)');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#1a1033');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: 'Color theme' })).toBeHidden();

  // Another page: applied before paint, by the inline script.
  await page.goto('/about/');
  await expect(html(page)).toHaveAttribute('data-theme', 'synthwave');
  expect(await bg(page)).toBe('rgb(26, 16, 51)');
});

test('the panel opens inside the screen', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  const panel = page.getByRole('group', { name: 'Color theme' });
  await expect(panel).toBeVisible();
  const box = (await panel.boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
  await expect(choice(page, 'paper')).toBeInViewport();
});

test('the console changes the theme', async ({ page }) => {
  await page.goto('/');
  const bar = page.getByRole('button', { name: /open the console/i });
  if (await bar.isVisible()) await bar.click();
  const input = page.getByRole('textbox', { name: 'Type a command' });
  await input.fill('theme paper');
  await input.press('Enter');
  await expect(html(page)).toHaveAttribute('data-theme', 'paper');
  expect(await bg(page)).toBe('rgb(251, 250, 247)');
  await input.fill('theme');
  await input.press('Enter');
  await expect(page.getByRole('log', { name: 'Console output' })).toContainText('* paper');
});

test('an unknown saved value falls back to night', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'bogus'));
  await page.goto('/');
  await expect(html(page)).not.toHaveAttribute('data-theme');
  expect(await bg(page)).toBe('rgb(13, 17, 23)');
});

test('without JavaScript the picker stays hidden', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('[data-theme-picker]')).toBeHidden();
  await ctx.close();
});
