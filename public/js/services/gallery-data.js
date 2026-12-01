const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function galleryImages(manifest, dictionary) {
  return manifest.map((entry) => {
    const key = entry.src.split('/').at(-1).replace(/\.[^.]+$/, '');
    const label = dictionary.galleryPage.images[key];
    if (!label) throw new Error(`Missing gallery label: ${key}`);
    return { ...entry, label, alt: label };
  });
}

export function galleryTiles(images) {
  return images.map((image, index) => `
    <button type="button" class="gallery-tile" data-gallery-index="${index}" aria-label="${escape(image.label)}">
      <span class="gallery-tile-media"><img src="${escape(image.src)}" alt="${escape(image.alt)}"${image.width && image.height ? ` width="${Number(image.width)}" height="${Number(image.height)}"` : ''} loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async" /></span>
    </button>`).join('');
}
