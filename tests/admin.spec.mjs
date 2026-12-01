import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function openAdmin(page, role) {
  await page.goto('/admin.html');
  await page.evaluate(async (role) => {
    const { getAvailableUsers } = await import('/js/admin/admin-auth.js');
    const user = getAvailableUsers().find((candidate) => candidate.role === role);
    localStorage.setItem('refugio-admin-session-v1', JSON.stringify({
      user, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 3600000).toISOString()
    }));
  }, role);
  await page.reload();
  await expect(page.locator('.admin-sidebar')).toBeVisible();
}

test('anonymous admin navigation shows login and invalid credentials remain denied', async ({ page }) => {
  await page.goto('/admin.html');
  await expect(page.locator('[data-form="login"]')).toBeVisible();
  await page.locator('[name="password"]').fill('invalid-password');
  await page.locator('[data-form="login"] [type="submit"]').click();
  await expect(page.locator('.admin-alert-danger')).toContainText('inválidos');
  await expect(page.locator('.admin-sidebar')).toHaveCount(0);
});

test('owner admin views render without errors and logout clears the session', async ({ page }) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openAdmin(page, 'owner');
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ['calendar', 'reservations', 'requests', 'pricing', 'services', 'expenses', 'employees', 'work', 'messages', 'reports', 'settings']) {
      if (width === 375) await page.getByRole('button', { name: 'Abrir menu', exact: true }).click();
      await page.locator(`[data-view="${view}"]`).first().click();
      await expect(page.locator('.admin-main')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${view} at ${width}`).toBe(true);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), `${view} at ${width}`).toEqual([]);
    }
  }
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(page.locator('[data-form="login"]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('refugio-admin-session-v1'))).toBe(null);
  expect(errors).toEqual([]);
});

test('employee view omits owner controls and expired sessions return to login', async ({ page }) => {
  await openAdmin(page, 'employee');
  for (const view of ['pricing', 'employees', 'reports', 'settings']) {
    await expect(page.locator(`[data-view="${view}"]`)).toHaveCount(0);
  }
  await page.evaluate(() => {
    const key = 'refugio-admin-session-v1';
    const session = JSON.parse(localStorage.getItem(key));
    session.expiresAt = new Date(0).toISOString();
    localStorage.setItem(key, JSON.stringify(session));
  });
  await page.locator('[data-view="calendar"]').first().click();
  await expect(page.locator('[data-form="login"]')).toBeVisible();
});

test('admin calendar and reservation dates follow Lisbon across the visitor midnight boundary', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, timezoneId: 'America/New_York', locale: 'pt-PT' });
  const page = await context.newPage();
  try {
    await page.clock.setFixedTime(new Date('2027-07-01T23:30:00Z'));
    await openAdmin(page, 'owner');
    await page.locator('[data-view="calendar"]').first().click();
    await expect(page.locator('.admin-calendar-today-note')).toHaveText('Hoje: 02/07/2027');
    await expect(page.locator('.admin-calendar-day.is-selected')).toHaveAttribute('data-date', '2027-07-02');
    await page.locator('[data-action="calendar-next"]').click();
    await page.locator('[data-action="calendar-today"]').click();
    await expect(page.locator('.admin-calendar-day.is-selected')).toHaveAttribute('data-date', '2027-07-02');
    await page.locator('[data-action="open-create-reservation"]').click();
    const form = page.locator('[data-form="create-reservation"]');
    await expect(form.locator('[name="checkIn"]')).toHaveValue('02/07/2027');
    await expect(form.locator('[name="checkOut"]')).toHaveValue('03/07/2027');
    await form.locator('[name="checkIn"]').fill('31/02/2027');
    await form.locator('[name="checkIn"]').dispatchEvent('change');
    const dateControl = form.locator('[name="checkIn"]').locator('..');
    await dateControl.getByRole('button', { name: 'Abrir calendário', exact: true }).click();
    await expect(form.locator('[name="checkIn"]')).toHaveValue('31/02/2027');
    await expect(dateControl.locator('[data-date-picker]')).toHaveValue('2027-07-02');
    await page.keyboard.press('Escape');
  } finally {
    await context.close();
  }
});
