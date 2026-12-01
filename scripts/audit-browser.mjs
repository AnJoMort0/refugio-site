import { chromium, firefox, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const output = process.argv[2] || 'temp/audit/after';
const origin = process.env.AUDIT_URL || 'http://127.0.0.1:3000';
if (!['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname)) throw new Error('Audits are limited to a local preview.');
await mkdir(output, { recursive: true });
const routes = ['index.html', 'alojamento.html', 'galeria.html', 'reservas.html', 'contacto.html', 'guia-local.html', 'qr.html', 'reserva-enviada.html', 'obrigado.html', '404.html', 'admin.html'];
const browser = await chromium.launch({ ...(process.platform === 'win32' ? { channel: 'msedge' } : {}), headless: true });
const context = await browser.newContext({ locale: 'pt-PT', reducedMotion: 'reduce' });
const results = [];
for (const route of routes) {
  for (const width of [375, 1440]) {
    const page = await context.newPage({ viewport: { width, height: 900 } });
    await page.setViewportSize({ width, height: 900 });
    const errors = [], requests = [], failed = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('request', req => requests.push({ method: req.method(), url: req.url() }));
    page.on('response', res => { if (res.status() >= 400) failed.push({ url: res.url(), status: res.status() }); });
    page.on('requestfailed', req => failed.push({ url: req.url(), error: req.failure()?.errorText }));
    await page.addInitScript(() => {
      window.auditMetrics = { cls: 0, lcp: 0 };
      new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.auditMetrics.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(list => { for (const e of list.getEntries()) window.auditMetrics.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const response = await page.goto(`${origin}/${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const metrics = await page.evaluate(() => ({
      title: document.title, lang: document.documentElement.lang,
      scrollWidth: document.documentElement.scrollWidth, viewport: innerWidth,
      headings: [...document.querySelectorAll('h1')].map(e => e.textContent.trim()),
      emptyLinks: [...document.querySelectorAll('a')].filter(e => e.checkVisibility() && (!e.getAttribute('href') || e.getAttribute('href') === '#')).map(e => e.outerHTML.slice(0, 300)),
      cookies: document.cookie, localStorageKeys: Object.keys(localStorage),
      ...window.auditMetrics,
      resources: performance.getEntriesByType('resource').reduce((o, e) => ({ count: o.count + 1, transferredBytes: o.transferredBytes + e.transferSize }), { count: 0, transferredBytes: 0 })
    }));
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    // Load offscreen photos for the evidence image after recording load metrics.
    await page.evaluate(async () => {
      await Promise.all([...document.images].filter((img) => img.getAttribute('src')).map(async (img) => {
        img.loading = 'eager';
        try { await img.decode(); } catch { /* Report image failures through the existing network evidence. */ }
      }));
    });
    metrics.brokenImages = await page.evaluate(() => [...document.images].filter(img => img.getAttribute('src') && (!img.complete || img.naturalWidth === 0)).map(img => img.currentSrc || img.src));
    await page.screenshot({ path: `${output}/${route.replace('.html', '')}-${width}.png`, fullPage: true });
    const item = { route, width, status: response.status(), metrics, errors, failed, external: requests.filter(r => !r.url.startsWith(origin)), violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => ({ target: n.target, html: n.html, summary: n.failureSummary })) })) };
    results.push(item);
    console.log(JSON.stringify({ route, width, status: item.status, overflow: metrics.scrollWidth - width, errors: errors.length, failures: failed.length, axe: item.violations.map(v => `${v.id}:${v.nodes.length}`), lcp: metrics.lcp, cls: metrics.cls }));
    await page.close();
  }
}
for (const width of [320,768,1024]) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 900 });
  for (const route of ['index.html','reservas.html','contacto.html','admin.html']) {
    await page.goto(`${origin}/${route}`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(JSON.stringify({ route, width, overflow }));
    results.push({ route, width, overflow });
  }
  await page.close();
}
await browser.close();
const engines = {};
for (const [name, engine] of Object.entries({ firefox, webkit })) {
  const b = await engine.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 900 } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const samples = [];
  for (const route of ['index.html','reservas.html','contacto.html','admin.html']) {
    const res = await p.goto(`${origin}/${route}`, { waitUntil: 'networkidle' });
    samples.push({ route, status: res.status(), title: await p.title(), overflow: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) });
  }
  engines[name] = { version: b.version(), samples, errors };
  console.log(JSON.stringify({ engine: name, ...engines[name] }));
  await b.close();
}
await writeFile(`${output}/results.json`, JSON.stringify({ captured: new Date().toISOString(), results, engines }, null, 2));
