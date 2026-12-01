import { test, expect } from '@playwright/test';

test('the last selected language wins when an earlier catalogue arrives late', async ({ page }) => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/locales/fr.json', async route => { await pending; await route.continue(); });
  await page.goto('/index.html');
  await page.locator('#language-menu-button').click();
  await Promise.all([page.waitForRequest('**/locales/fr.json'), page.locator('[data-language-option="fr"]').click()]);
  await page.locator('[data-language-option="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
  const loaded = page.waitForResponse('**/locales/fr.json');
  release();
  await loaded;
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
});

test('failed language changes keep the current language and offer a working retry', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/locales/fr.json', route => route.fulfill({ status: 503, body: '' }));
  await page.goto('/contacto.html');
  await page.locator('#language-menu-button').click();
  await page.locator('[data-language-option="fr"]').click();
  await expect(page.locator('[data-page-status]')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
  await expect(page.locator('.contact-form')).not.toHaveAttribute('inert', '');
  await page.unroute('**/locales/fr.json');
  await page.locator('[data-language-option="fr"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR');
  await expect(page.locator('[data-page-status]')).toBeHidden();
  await expect(page.locator('.contact-form [type="submit"]')).not.toBeEmpty();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR');
  expect(errors).toEqual([]);
});

test('all four catalogues populate translated attributes and survive switching and reload', async ({ page }) => {
  await page.goto('/contacto.html');
  for (const [language, htmlLang] of [['en', 'en-GB'], ['fr', 'fr-FR'], ['es', 'es-ES'], ['pt', 'pt-PT']]) {
    await page.locator('#language-menu-button').click();
    await page.locator(`[data-language-option="${language}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang);
    const missing = await page.locator('[data-i18n-attr]').evaluateAll(elements => elements.flatMap(element =>
      Object.keys(JSON.parse(element.dataset.i18nAttr)).filter(attribute => !element.getAttribute(attribute)).map(attribute => `${element.tagName}:${attribute}`)
    ));
    expect(missing, language).toEqual([]);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang);
    await expect(page.locator('.contact-form')).not.toHaveAttribute('inert', '');
  }
});
