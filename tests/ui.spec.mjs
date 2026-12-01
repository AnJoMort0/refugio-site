import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['index.html', 'alojamento.html', 'galeria.html', 'reservas.html', 'contacto.html', 'guia-local.html', 'qr.html', 'reserva-enviada.html', 'obrigado.html', '404.html', 'admin.html'];

test('public routes render without script errors, overflow or accessibility failures', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 375, height: 900 });
  for (const route of routes) {
    const response = await page.goto('/' + route);
    expect(response.status(), route).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1').first()).not.toBeEmpty();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), route).toEqual([]);
    const brokenImages = await page.locator('img[src]').evaluateAll(async (images) => {
      const photos = images.filter((image) => image.getAttribute('src'));
      await Promise.all(photos.map(async (image) => {
        image.loading = 'eager';
        try { await image.decode(); } catch { /* Report failed decoding below. */ }
      }));
      return photos.filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.currentSrc || image.src);
    });
    expect(brokenImages, route).toEqual([]);
    expect(await page.locator('a:visible').evaluateAll((links) => links.filter((link) => /example\.com|REPLACE_ME|^#$/.test(link.getAttribute('href') || '')).map((link) => link.getAttribute('href'))), route).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('key layouts fit all requested viewport widths', async ({ page }) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['index.html', 'reservas.html', 'contacto.html', 'guia-local.html', 'admin.html']) {
      await page.goto('/' + route);
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} at ${width}`).toBe(true);
    }
  }
});

test('language and mobile navigation work from the keyboard and dismiss with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 900 });
  await page.goto('/');
  await expect(page.locator('.header-contact')).toHaveAccessibleName('Contacto');
  await page.setViewportSize({ width: 375, height: 900 });
  await page.locator('#language-menu-button').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#language-options')).toBeVisible();
  await page.locator('[data-language-option="en"]').press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
  await expect(page.locator('#language-menu-button')).toBeFocused();
  await expect(page.locator('#language-options')).toBeHidden();
  await page.locator('.nav-toggle').press('Enter');
  await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'false');
});

test('gallery lightbox contains focus, navigates and returns focus on dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/galeria.html');
  await page.waitForLoadState('networkidle');
  const first = page.locator('.gallery-tile').first();
  await first.press('Enter');
  const modal = page.locator('#gallery-lightbox');
  await expect(modal).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('#gallery-lightbox').contains(document.activeElement))).toBe(true);
  await page.locator('#lightbox-next').click();
  await expect(page.locator('#gallery-lightbox-count')).toHaveText('2 / 14');
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(first).toBeFocused();
});

test('guest skip navigation focuses its destination after initial and translated rendering', async ({ page }) => {
  await page.goto('/qr.html');
  await page.waitForLoadState('networkidle');
  const skip = page.locator('.skip-link');
  await skip.press('Enter');
  await expect(page.locator('#qr-welcome-title')).toBeFocused();
  await page.locator('#language-menu-button').click();
  await page.locator('[data-language-option="fr"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR');
  await skip.press('Enter');
  await expect(page.locator('#qr-welcome-title')).toBeFocused();
});

test('guide destinations have adequately sized keyboard alternatives to dense map markers', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/guia-local.html');
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible();
  const destinations = await page.locator('[data-guide-map-select]').evaluateAll((buttons) => buttons.map((button) => button.dataset.guideMapSelect));
  expect(destinations.length).toBeGreaterThan(0);
  for (const id of destinations) {
    const card = page.locator(`[data-guide-card="${id}"]`);
    const name = await card.locator('h3').textContent();
    const button = card.locator('[data-guide-map-select]');
    const bounds = await button.boundingBox();
    expect(bounds.width, id).toBeGreaterThanOrEqual(24);
    expect(bounds.height, id).toBeGreaterThanOrEqual(24);
    await button.press('Enter');
    await expect(page.locator('.leaflet-popup-content strong').last()).toHaveText(name);
    await expect(page.locator('[data-guide-map-title]')).toBeFocused();
  }
  const partners = await page.locator('[data-partner-id]').evaluateAll((cards) => cards.map((card) => card.dataset.partnerId));
  for (const id of partners) {
    const card = page.locator(`[data-partner-id="${id}"]`);
    const name = await card.locator('h3').textContent();
    await card.locator('[data-guide-partner-toggle]').press('Enter');
    const button = card.locator('[data-guide-partner-open]');
    await button.press('Enter');
    const bounds = await button.boundingBox();
    expect(bounds.width, id).toBeGreaterThanOrEqual(24);
    expect(bounds.height, id).toBeGreaterThanOrEqual(24);
    await expect(page.locator('.leaflet-popup-content strong').last()).toHaveText(name);
    await expect(page.locator('[data-guide-map-title]')).toBeFocused();
  }
});

async function fillBooking(page) {
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00Z'));
  await page.goto('/reservas.html');
  await expect(page.locator('#booking-form')).not.toHaveAttribute('inert', '');
  await page.locator('#checkin-date').fill('2027-11-20');
  await page.locator('#checkin-date').dispatchEvent('change');
  await page.locator('#checkout-date').fill('2027-11-22');
  await page.locator('#checkout-date').dispatchEvent('change');
  await page.locator('#contact-name').fill('Synthetic Tester');
  await page.locator('#contact-email').fill('synthetic@example.com');
  await page.locator('#contact-phone').fill('+447700900123');
  await page.locator('#contact-street').fill('1 Test Street');
  await page.locator('#contact-postal-code').fill('SW1A 1AA');
  await page.locator('#contact-city').fill('Test City');
  await page.locator('#contact-country').selectOption({ label: 'Reino Unido' }, { force: true });
  await page.locator('#checkin-time').fill('15:00');
  await page.locator('#checkout-time').fill('10:00');
  const bed = page.locator('input[name="bed_preference"]').first();
  if (await page.locator('#bed-preference-group').isVisible()) await bed.check({ force: true });
  await page.locator('#rules-confirmation').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#rules-confirmation')).toBeChecked();
}

test('a blocked receipt write cannot create a request or a success screen', async ({ page }) => {
  await fillBooking(page);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('refugio-admin-prototype-state-v1')).websiteRequests.length);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'refugio-demo-booking-receipt-v1') throw new DOMException('Storage denied', 'SecurityError');
      return original.call(this, key, value);
    };
  });
  await page.locator('#booking-form [type="submit"]').click();
  await expect(page.locator('#booking-form-status')).toContainText('Não foi possível guardar');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('refugio-admin-prototype-state-v1')).websiteRequests.length)).toBe(before);
  await expect(page.locator('#contact-email')).toHaveValue('synthetic@example.com');
  await expect(page.locator('#booking-form [type="submit"]')).toBeEnabled();
  expect(new URL(page.url()).pathname).toBe('/reservas.html');
});

test('accommodation gifts cannot consume bike charges after a group reduction', async ({ page }) => {
  await fillBooking(page);
  await page.evaluate(() => {
    const key = 'refugio-admin-prototype-state-v1';
    const state = JSON.parse(localStorage.getItem(key));
    state.pricing.adultNight = 70;
    state.pricing.bikeDay = 5;
    Object.assign(state.services.find(service => service.id === 'bikes'), { price: 5, enabled: true, showOnBooking: true });
    state.pricing.seasons = [];
    state.pricing.groupDiscounts = [{ id: 'SYNTHETIC-GROUP', minGuests: 4, amountPerNight: 5, active: true }];
    state.pricing.discounts = [{ id: 'SYNTHETIC-GIFT', code: 'SYNTHETICGIFT', type: 'gift', gift: { guests: 4, nights: 2, bikes: 0, bikeDays: 0 }, active: true, usedCount: 0, maxUses: 0 }];
    localStorage.setItem(key, JSON.stringify(state));
  });
  await fillBooking(page);
  await page.locator('#adult-count').fill('4');
  await page.locator('#adult-count').dispatchEvent('change');
  await page.locator('#bike-reservation-toggle').check({ force: true });
  await page.locator('#bike-count').fill('2');
  await page.locator('#bike-count').dispatchEvent('change');
  await page.locator('#bike-rental-days').fill('1');
  await page.locator('#bike-rental-days').dispatchEvent('change');
  await page.locator('#discount-code').fill('SYNTHETICGIFT');
  await page.locator('#discount-code').dispatchEvent('change');
  await expect(page.locator('#summary-total')).toHaveText(/^10(?:,00)?\s*€$/);
  await page.locator('#booking-form [type="submit"]').click();
  await expect(page).toHaveURL(/\/reserva-enviada\.html$/);
  const request = await page.evaluate(() => JSON.parse(localStorage.getItem('refugio-admin-prototype-state-v1')).websiteRequests[0]);
  expect(request.estimatedTotal).toBe(10);
  expect(request.pricing.discountAmount).toBe(550);
});

test('booking request saves once and confirmation never exposes personal URL data', async ({ page }) => {
  await fillBooking(page);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('refugio-admin-prototype-state-v1')).websiteRequests.length);
  await page.evaluate(() => {
    const form = document.querySelector('#booking-form');
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page).toHaveURL(/\/reserva-enviada\.html$/);
  await expect(page.locator('#sent-email')).toHaveText('synthetic@example.com');
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('refugio-admin-prototype-state-v1')).websiteRequests.length);
  expect(after).toBe(before + 1);
  await page.reload();
  await expect(page.locator('#sent-email')).toHaveText('synthetic@example.com');
  expect(await page.locator('.booking-contact-button').getAttribute('href')).not.toContain('synthetic');
  await page.goBack();
  await expect(page.locator('#booking-form [type="submit"]')).toBeEnabled();
});

test('failed booking persistence retains the form and never shows success', async ({ page }) => {
  await fillBooking(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'refugio-admin-prototype-state-v1') throw new DOMException('Quota exceeded', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.locator('#booking-form [type="submit"]').click();
  await expect(page.locator('#booking-form-status')).toContainText('Não foi possível guardar');
  await expect(page.locator('#contact-email')).toHaveValue('synthetic@example.com');
  await expect(page.locator('#booking-form [type="submit"]')).toBeEnabled();
  expect(new URL(page.url()).pathname).toBe('/reservas.html');
});

test('forged receipt URLs and corrupt saved data do not become successful requests', async ({ page }) => {
  await page.goto('/reserva-enviada.html?contact_email=forged@example.com&reservation_total=1');
  await expect(page.locator('#booking-sent-empty')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await page.evaluate(() => localStorage.setItem('refugio-admin-prototype-state-v1', '{corrupt'));
  await page.goto('/reservas.html');
  await expect(page.locator('[data-page-status]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('refugio-admin-prototype-state-v1'))).toBe('{corrupt');
});

test('contact validation and intended confirmation keep personal data out of navigation', async ({ page }) => {
  await page.goto('/contacto.html');
  await expect(page.locator('.contact-form')).not.toHaveAttribute('inert', '');
  await page.locator('.contact-form [type="submit"]').click();
  expect(new URL(page.url()).pathname).toBe('/contacto.html');
  await page.locator('[name="name"]').fill('Synthetic Tester');
  await page.locator('[name="email"]').fill('synthetic@example.com');
  await page.locator('#contact-context').selectOption('none', { force: true });
  await page.locator('#contact-topic').selectOption('other', { force: true });
  await page.locator('[name="message"]').fill('Synthetic message');
  await page.locator('.contact-form [type="submit"]').click();
  await expect(page).toHaveURL(/\/obrigado\.html$/);
});

test('Google embed makes no third-party request before deliberate activation', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => { if (new URL(request.url()).hostname.includes('google')) requests.push(request.url()); });
  await page.goto('/alojamento.html');
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
  await expect(page.locator('[data-site-src="mapsEmbed"]')).toBeHidden();
  await page.route('https://www.google.com/**', (route) => route.fulfill({ body: '<h1>Isolated map fixture</h1>', contentType: 'text/html' }));
  await page.locator('[data-load-map]').click();
  await expect(page.locator('[data-site-src="mapsEmbed"]')).toBeVisible();
  expect(await page.locator('[data-site-src="mapsEmbed"]').getAttribute('src')).toContain('https://www.google.com/maps');
});

test('nested missing URLs retain the real 404 status and working page assets', async ({ page }) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  const response = await page.goto('/missing/nested-page');
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('Não encontrámos');
  await expect(page.locator('.site-header')).toBeVisible();
  expect(await page.locator('.brand').getAttribute('href')).toBe('/index.html');
  expect(failures).toEqual([]);
});

test('locale failure retains the rendered content and presents a useful error', async ({ page }) => {
  await page.route('**/locales/*.json', (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('/reservas.html');
  await expect(page.locator('[data-page-status]')).toBeVisible();
  await expect(page.locator('[data-page-status]')).not.toBeEmpty();
  await expect(page.locator('#booking-form')).toHaveAttribute('inert', '');
  await expect(page.locator('h1')).not.toBeEmpty();
});

test('arrival cutoff follows Lisbon even when the visitor is in New York', async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: 'America/New_York', locale: 'pt-PT' });
  try {
    const page = await context.newPage();
    for (const [now, minimum] of [['2027-07-01T13:59:00Z', '2027-07-02'], ['2027-07-01T14:00:00Z', '2027-07-03']]) {
      await page.clock.setFixedTime(new Date(now));
      await page.goto('http://127.0.0.1:3002/reservas.html');
      await expect(page.locator('#booking-form')).not.toHaveAttribute('inert', '');
      await expect(page.locator('#checkin-date')).toHaveAttribute('min', minimum);
    }
  } finally {
    await context.close();
  }
});
