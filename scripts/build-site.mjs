import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSiteShell } from '../public/js/ui/site-shell.js';
import { SITE_CONFIG } from '../public/js/config/site-config.js';
import { imageDimensions } from './image-metadata.mjs';
import { galleryImages, galleryTiles } from '../public/js/services/gallery-data.js';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
const dictionary = JSON.parse(await readFile(new URL('../public/locales/pt.json', import.meta.url), 'utf8'));
const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const translated = (key) => {
  const value = key.split('.').reduce((object, part) => object?.[part], dictionary);
  if (typeof value !== 'string') throw new Error(`Missing text translation: ${key}`);
  return escape(value);
};

// Only the project's leaf text and quoted attribute conventions are transformed.
function translateHtml(html) {
  html = html.replace(/<([a-z][\w-]*)(\s[^>]*\bdata-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/gi,
    (_, tag, attributes, key) => `<${tag}${attributes}>${translated(key)}</${tag}>`);
  return html.replace(/<[a-z][^>]*\bdata-i18n-attr='([^']+)'[^>]*>/gi, (tag, mapping) => {
    for (const [attribute, key] of Object.entries(JSON.parse(mapping))) {
      const pattern = new RegExp(`\\b${attribute}="[^"]*"`);
      const value = `${attribute}="${translated(key)}"`;
      tag = pattern.test(tag) ? tag.replace(pattern, () => value) : tag.replace(/\s*\/?>(?=$)/, (ending) => ` ${value}${ending}`);
    }
    return tag;
  });
}

export async function buildSite() {
  const projectDirectory = fileURLToPath(new URL('../', import.meta.url));
  const outputDirectory = path.resolve(projectDirectory, 'dist');
  if (path.relative(projectDirectory, outputDirectory) !== 'dist') throw new Error('Unsafe build output path.');
  await rm(outputDirectory, { recursive: true, force: true });
  await cp(publicDirectory, outputDirectory, { recursive: true });
  let pageCount = 0;
  for (const name of (await readdir(publicDirectory)).filter((file) => file.endsWith('.html'))) {
    const file = path.join(publicDirectory, name);
    const source = await readFile(file, 'utf8');
    const page = source.match(/<body[^>]*data-page="([^"]+)"/)?.[1];
    if (page === 'admin') continue;
    let html = source;
    const shell = buildSiteShell(page);
    for (const [kind, target] of [['header', 'header'], ['footer', 'footer'], ['sticky', 'sticky-booking']]) {
      const markup = `<!-- site-${kind} -->${shell[kind]}<!-- /site-${kind} -->`;
      const region = new RegExp(`<!-- site-${kind} -->[\\s\\S]*?<!-- /site-${kind} -->|<div data-${kind === 'sticky' ? 'sticky-booking' : `site-${target}`}><\\/div>`);
      html = html.replace(region, () => markup);
    }
    html = translateHtml(html);
    let headingId = 'main-content';
    html = html.replace(/<h1\b[^>]*>/, (tag) => {
      headingId = tag.match(/\bid="([^"]+)"/)?.[1] || headingId;
      if (!tag.includes('id=')) tag = tag.replace('<h1', `<h1 id="${headingId}"`);
      if (!tag.includes('tabindex=')) tag = tag.replace('<h1', '<h1 tabindex="-1"');
      return tag;
    });
    html = html.replace('class="skip-link" href="#main-content"', `class="skip-link" href="#${headingId}"`);
    if (page === 'gallery') {
      const manifest = JSON.parse(await readFile(path.join(publicDirectory, 'assets/images/manifest.json'), 'utf8'));
      html = html.replace(/(<div id="gallery-grid"[^>]*>)[\s\S]*?(<\/div>)/, (_, start, end) => start + galleryTiles(galleryImages(manifest, dictionary)) + end);
    }
    if (!html.includes('data-page-status')) html = html.replace(/(<main\b[^>]*>)/, '$1\n    <p class="container page-error" data-page-status data-i18n="requestErrors.load" role="alert" hidden></p>');
    html = translateHtml(html);
    const images = [...html.matchAll(/<img\b[^>]*>/g)];
    for (const [index, match] of images.entries()) {
      const source = match[0].match(/\bsrc="\.\/([^"]+)"/)?.[1];
      if (!source) continue;
      const dimensions = await imageDimensions(path.join(publicDirectory, source));
      let image = match[0];
      if (dimensions) {
        for (const [key, value] of Object.entries(dimensions)) {
          image = image.replace(new RegExp(` ${key}="[^"]*"`), '');
          image = image.replace('<img', `<img ${key}="${value}"`);
        }
      }
      if (index === 0 && ['home', 'accommodation'].includes(page)) {
        if (!image.includes('fetchpriority=')) image = image.replace('<img', '<img fetchpriority="high"');
      } else if (!image.includes('loading=')) image = image.replace('<img', '<img loading="lazy"');
      html = html.replace(match[0], () => image);
    }
    // Unconfigured contacts are omitted from raw HTML as well as the live DOM.
    html = html.replace(/<a\b[^>]*data-site-link="(email|phone|facebook|instagram)"[^>]*>[\s\S]*?<\/a>/g, (anchor, key) => {
      const value = key === 'email' ? SITE_CONFIG.contact.email : key === 'phone' ? SITE_CONFIG.contact.phoneHref : SITE_CONFIG.social[key];
      return value ? anchor : '';
    });
    if (!SITE_CONFIG.contact.email && !SITE_CONFIG.contact.phoneHref) html = html.replace('class="footer-contact"', 'class="footer-contact" hidden');
    if (!SITE_CONFIG.contact.whatsappNumber) html = html.replace('class="floating-whatsapp-cta"', 'class="floating-whatsapp-cta" hidden');
    if (page === 'guest-stay') {
      const hide = { contactos: !SITE_CONFIG.hosts.some((host) => host.phone || host.whatsapp), wifi: !SITE_CONFIG.wifi.ssid };
      html = html.replace(/<section\b[^>]*\bid="(contactos|wifi)"[^>]*>/g, (tag, id) => {
        tag = tag.replace(/\s+hidden(?=\s|>)/g, '');
        return hide[id] ? tag.replace('<section ', '<section hidden ') : tag;
      });
      html = html.replace(/<a\b[^>]*href="#(contactos|wifi)"[^>]*>/g, (tag, id) => {
        tag = tag.replace(/\s+hidden(?=\s|>)/g, '');
        return hide[id] ? tag.replace('<a ', '<a hidden ') : tag;
      });
    }
    if (!html.includes('name="referrer"')) html = html.replace('</head>', '  <meta name="referrer" content="no-referrer" />\n</head>');
    if (!html.includes('name="robots"')) html = html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n</head>');
    if (page === 'not-found') html = html.replace(/\b(href|src|action)="\.\/([^"]+)"/g, '$1="/$2"');
    await writeFile(path.join(outputDirectory, name), html);
    pageCount += 1;
  }
  return pageCount;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log(`Built ${await buildSite()} public pages and the admin entry into dist/. Source HTML is unchanged.`);
}
