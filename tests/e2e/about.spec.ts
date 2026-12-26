import { test, expect } from '@playwright/test';

const photo = (page: import('@playwright/test').Page) => page.getByRole('img', { name: 'Photo of Yizhak (Itzik) Orfanian' });

test('the about page shows the photo beside the name', async ({ page }, info) => {
  await page.goto('/about/');
  const img = photo(page);
  await expect(img).toBeVisible();
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(480);
  const box = (await img.boundingBox())!;
  const h1 = (await page.locator('h1').boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
  expect(box.x + box.width).toBeLessThanOrEqual(h1.x + 1); // left of the name
  expect(box.width).toBeLessThanOrEqual(info.project.name === 'desktop' ? 240 : 130);
});

test('the photo tilts toward the mouse', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/about/');
  await expect(page.locator('[data-tilt]')).toHaveAttribute('data-tilt', 'on');
  const transform = () => photo(page).evaluate((el) => el.style.transform);
  await page.mouse.move(10, 300);
  await expect.poll(async () => Number((await transform()).match(/rotateY\((-?[\d.]+)deg\)/)?.[1])).toBeLessThan(-8);
  await page.mouse.move(page.viewportSize()!.width - 10, 300);
  await expect.poll(async () => Number((await transform()).match(/rotateY\((-?[\d.]+)deg\)/)?.[1])).toBeGreaterThan(8);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the photo stays still', async ({ page }) => {
    await page.goto('/about/');
    await page.mouse.move(10, 300);
    await page.waitForTimeout(500);
    expect(await photo(page).evaluate((el) => el.style.transform)).toBe('');
    await expect(page.locator('[data-tilt]')).toHaveAttribute('data-tilt', '');
  });
});
