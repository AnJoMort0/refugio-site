import { test, expect } from '@playwright/test';

test('enlarged text keeps public controls and content within the viewport', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['reservas.html', 'qr.html', 'guia-local.html']) {
      await page.goto('/' + route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.documentElement.style.setProperty('font-size', '200%', 'important'));
      await expect.poll(() => page.locator('main p').first().evaluate(element => getComputedStyle(element).fontSize)).toBe('32px');
      const overflow = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth - innerWidth,
        elements: [...document.querySelectorAll('body *')].filter(element => {
          if (!element.checkVisibility() || element.classList.contains('sr-only')) return false;
          const range = document.createRange(); range.selectNodeContents(element);
          return range.getBoundingClientRect().right > innerWidth + 2;
        }).slice(-8).map(element => ({ tag: element.tagName, class: element.className, text: element.textContent.slice(0, 35), right: element.getBoundingClientRect().right }))
      }));
      expect(overflow.width, `${route} at ${width}: ${JSON.stringify(overflow.elements)}`).toBeLessThanOrEqual(0);
      for (const selector of ['.brand', '#language-menu-button']) {
        const bounds = await page.locator(selector).boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
      }
      if (width < 1120) {
        await page.locator('.nav-toggle').click();
        await expect(page.locator('.site-nav')).toBeVisible();
        // Visibility can precede the reveal's final frame, even at reduced motion's 1 ms.
        await page.locator('.site-nav').evaluate(element =>
          Promise.all(element.getAnimations().map(animation => animation.finished)));
        const header = await page.locator('.site-header').boundingBox();
        const menu = await page.locator('.site-nav').boundingBox();
        expect(menu.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
      }
    }
  }
});
