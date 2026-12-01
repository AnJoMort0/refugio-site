import { getCurrentDictionary } from '../services/i18n.js';
import { galleryImages, galleryTiles } from '../services/gallery-data.js';

export async function initGalleryPage() {
  const grid = document.querySelector('#gallery-grid');
  if (!grid) return;

  const emptyState = document.querySelector('#gallery-empty');
  const lightbox = document.querySelector('#gallery-lightbox');
  const lightboxImage = document.querySelector('#gallery-lightbox-image');
  const lightboxLabel = document.querySelector('#gallery-lightbox-label');
  const lightboxCount = document.querySelector('#gallery-lightbox-count');
  const closeButton = document.querySelector('#lightbox-close');
  const prevButton = document.querySelector('#lightbox-prev');
  const nextButton = document.querySelector('#lightbox-next');
  const zoomInButton = document.querySelector('#lightbox-zoom-in');
  const zoomOutButton = document.querySelector('#lightbox-zoom-out');
  const zoomResetButton = document.querySelector('#lightbox-zoom-reset');
  const lightboxViewport = document.querySelector('.gallery-lightbox-viewport');

  let images = [];
  let manifest;
  let activeIndex = 0;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let panStart = null;
  let swipeStart = null;

  const clampPan = () => {
    if (!lightboxImage || !lightboxViewport || zoom <= 1) {
      panX = 0;
      panY = 0;
      return;
    }

    const maxX = Math.max(0, ((lightboxImage.clientWidth * zoom) - lightboxViewport.clientWidth) / 2);
    const maxY = Math.max(0, ((lightboxImage.clientHeight * zoom) - lightboxViewport.clientHeight) / 2);

    panX = Math.min(maxX, Math.max(-maxX, panX));
    panY = Math.min(maxY, Math.max(-maxY, panY));
  };

  const applyLightboxTransform = () => {
    if (!lightboxImage) return;

    lightboxImage.style.setProperty('--lightbox-zoom', String(zoom));
    lightboxImage.style.setProperty('--lightbox-pan-x', `${Math.round(panX)}px`);
    lightboxImage.style.setProperty('--lightbox-pan-y', `${Math.round(panY)}px`);
    lightboxViewport?.classList.toggle('is-zoomed', zoom > 1);
  };

  const setZoom = (value) => {
    zoom = Math.min(4, Math.max(1, Number(value.toFixed(2))));
    clampPan();
    applyLightboxTransform();
    if (zoomResetButton) {
      zoomResetButton.textContent = `${Math.round(zoom * 100)}%`;
      zoomResetButton.setAttribute('aria-label', `${zoomResetButton.textContent} · ${getCurrentDictionary().galleryPage?.lightbox?.zoomReset || ''}`);
    }
  };

  const renderLightbox = () => {
    const image = images[activeIndex];
    if (!image || !lightboxImage || !lightboxLabel || !lightboxCount) return;

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxLabel.textContent = image.label;
    lightboxCount.textContent = `${activeIndex + 1} / ${images.length}`;
    panX = 0;
    panY = 0;
    setZoom(1);
  };

  const openLightbox = (index) => {
    activeIndex = index;
    renderLightbox();
    lightbox?.showModal();
  };

  const closeLightbox = () => {
    lightbox?.close();
  };

  const goTo = (direction) => {
    activeIndex = (activeIndex + direction + images.length) % images.length;
    renderLightbox();
  };

  const mountImages = () => {
    if (grid.querySelectorAll('[data-gallery-index]').length !== images.length) grid.innerHTML = galleryTiles(images);
    grid.querySelectorAll('[data-gallery-index]').forEach((button) => {
      button.addEventListener('click', () => openLightbox(Number(button.dataset.galleryIndex)));
    });
  };

  try {
    const response = await fetch('./assets/images/manifest.json');
    if (!response.ok) throw new Error('Gallery unavailable');
    manifest = await response.json();
    images = galleryImages(manifest, getCurrentDictionary());
    if (!images.length) throw new Error('Gallery empty');
  } catch {
    emptyState.hidden = false;
    return;
  }

  mountImages();
  document.addEventListener('language:changed', () => {
    images = galleryImages(manifest, getCurrentDictionary());
    grid.querySelectorAll('[data-gallery-index]').forEach((button, index) => {
      button.setAttribute('aria-label', images[index].label);
      button.querySelector('img').alt = images[index].alt;
    });
    if (lightbox.open) renderLightbox();
  });
  closeButton.addEventListener('click', closeLightbox);
  prevButton.addEventListener('click', () => goTo(-1));
  nextButton.addEventListener('click', () => goTo(1));
  zoomInButton.addEventListener('click', () => setZoom(zoom + 0.25));
  zoomOutButton.addEventListener('click', () => setZoom(zoom - 0.25));
  zoomResetButton.addEventListener('click', () => setZoom(1));
  lightboxImage.draggable = false;
  lightboxImage.addEventListener('load', () => { clampPan(); applyLightboxTransform(); });

  lightbox.addEventListener('close', () => {
    swipeStart = null;
    panStart = null;
    lightboxViewport.classList.remove('is-zoomed', 'is-panning');
  });
  lightbox.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (['ArrowRight', 'ArrowLeft', '+', '-'].includes(event.key)) event.preventDefault();
    if (event.key === 'ArrowRight') goTo(1);
    if (event.key === 'ArrowLeft') goTo(-1);
    if (event.key === '+') setZoom(zoom + 0.25);
    if (event.key === '-') setZoom(zoom - 0.25);
  });

  lightboxViewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (zoom <= 1) swipeStart = pointer;
    else {
      event.preventDefault();
      panStart = { ...pointer, panX, panY };
      lightboxViewport.classList.add('is-panning');
    }
    lightboxViewport.setPointerCapture(event.pointerId);
  });
  lightboxViewport.addEventListener('pointermove', (event) => {
    if (!panStart || panStart.id !== event.pointerId) return;
    panX = panStart.panX + event.clientX - panStart.x;
    panY = panStart.panY + event.clientY - panStart.y;
    clampPan();
    applyLightboxTransform();
  });
  for (const eventName of ['pointerup', 'pointercancel']) {
    lightboxViewport.addEventListener(eventName, (event) => {
      if (swipeStart?.id === event.pointerId) {
        const dx = event.clientX - swipeStart.x;
        const dy = event.clientY - swipeStart.y;
        if (eventName === 'pointerup' && Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) goTo(dx < 0 ? 1 : -1);
        swipeStart = null;
      }
      if (panStart?.id === event.pointerId) {
        panStart = null;
        lightboxViewport.classList.remove('is-panning');
      }
    });
  }
  lightboxViewport.addEventListener('wheel', (event) => {
    event.preventDefault();
    if (zoom > 1 && !event.ctrlKey && !event.metaKey) {
      panX -= event.deltaX;
      panY -= event.deltaY;
      clampPan();
      applyLightboxTransform();
    } else setZoom(zoom + (event.deltaY < 0 ? 0.12 : -0.12));
  }, { passive: false });
}
