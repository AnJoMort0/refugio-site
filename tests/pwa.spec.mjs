import { test, expect } from '@playwright/test';

test('admin static shell opens offline while API requests remain unavailable', async ({ page, context }) => {
  await page.goto('/admin.html');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-form="login"]')).toBeVisible();
  const result = await page.evaluate(async () => {
    try { return (await fetch('/api/private')).status; } catch { return 'unavailable'; }
  });
  expect(result).toBe('unavailable');
  await context.setOffline(false);
});
