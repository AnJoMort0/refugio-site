import { test, expect } from '@playwright/test';

test('calendar selection and month navigation retain logical keyboard focus', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00Z'));
  await page.goto('/reservas.html');
  await expect(page.locator('#booking-form')).not.toHaveAttribute('inert', '');
  const day = page.locator('.calendar-day:enabled').first();
  const date = await day.getAttribute('data-date');
  await day.press('Enter');
  await expect(page.locator('#checkin-date')).toHaveValue(date);
  await expect(page.locator(`.calendar-day[data-date="${date}"]`)).toBeFocused();
  const checkout = page.locator('.calendar-day.is-valid-checkout:enabled').first();
  const checkoutDate = await checkout.getAttribute('data-date');
  await checkout.press('Enter');
  await expect(page.locator('#checkout-date')).toHaveValue(checkoutDate);
  expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
  const next = page.getByRole('button', { name: 'Ver meses seguintes', exact: true });
  await next.press('Enter');
  await expect(next).toBeFocused();
  await page.getByRole('button', { name: 'Ver meses anteriores', exact: true }).press('Enter');
  await expect(next).toBeFocused();
});
