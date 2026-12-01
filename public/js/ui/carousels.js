import { getCurrentDictionary } from '../services/i18n.js';

export function initCarousels() {
  const controls = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const cards = [...carousel.children];
    if (cards.length < 2) return;
    carousel.tabIndex = 0;
    const shell = document.createElement('div');
    shell.className = 'carousel-shell';
    carousel.before(shell);
    shell.append(carousel);

    const move = (direction) => {
      const current = cards.reduce((closest, card) =>
        Math.abs(card.offsetLeft - carousel.scrollLeft) < Math.abs(closest.offsetLeft - carousel.scrollLeft)
          ? card : closest, cards[0]);
      const next = cards[(cards.indexOf(current) + direction + cards.length) % cards.length];
      carousel.scrollTo({ left: next.offsetLeft, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    };
    for (const [direction, offset] of [['prev', -1], ['next', 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `carousel-edge-control carousel-edge-control-${direction}`;
      button.textContent = direction === 'prev' ? '‹' : '›';
      button.addEventListener('click', () => move(offset));
      shell.append(button);
      controls.push({ button, direction });
    }
    carousel.addEventListener('keydown', (event) => {
      if (event.target !== carousel || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
  });
  const updateLabels = (dictionary) => controls.forEach(({ button, direction }) => {
    button.setAttribute('aria-label', dictionary.carousel?.[direction === 'prev' ? 'previous' : 'next'] || '');
  });
  updateLabels(getCurrentDictionary());
  document.addEventListener('language:changed', ({ detail }) => updateLabels(detail.dictionary));
}
