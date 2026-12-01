export const SITE_CONFIG = Object.freeze({
  property: Object.freeze({
    name: 'O Refúgio',
    address: 'Rua da Arejinha 627, 4550-518 Pedorido',
    coordinates: Object.freeze([41.0204812, -8.3823133]),
    mapsUrl: 'https://www.google.com/maps/place/O+Ref%C3%BAgio/@41.0204812,-8.3823133,17z/data=!4m6!3m5!1s0xd24830c21a7821f:0x7babb9259b50311a!8m2!3d41.0204812!4d-8.3823133!16s%2Fg%2F11vqhfvg0k',
    mapsEmbedUrl: 'https://www.google.com/maps?q=Rua%20da%20Arejinha%20627%2C%204550-518%20Pedorido&output=embed',
    reviewUrl: 'https://www.google.com/maps/place/O+Ref%C3%BAgio/@41.0204812,-8.3823133,17z/data=!4m8!3m7!1s0xd24830c21a7821f:0x7babb9259b50311a!8m2!3d41.0204812!4d-8.3823133!9m1!1b1!16s%2Fg%2F11vqhfvg0k'
  }),
  contact: Object.freeze({
    email: 'reservas@orefugio.example',
    phoneDisplay: '+351 000 000 000',
    get phoneHref() { return this.phoneDisplay.replace(/[^+\d]/g, ''); },
    get whatsappNumber() { return this.phoneDisplay.replace(/\D/g, ''); }
  }),
  hosts: Object.freeze([]),
  wifi: Object.freeze({
    ssid: '',
    password: '',
    security: 'WPA'
  }),
  social: Object.freeze({
    facebook: '',
    instagram: ''
  }),
  creator: Object.freeze({
    name: 'André Fonseca',
    url: 'https://linktr.ee/anjomorto'
  }),
  map: Object.freeze({
    tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }),
  guestStay: Object.freeze({
    checkoutWasteMapUrl: 'https://www.google.com/maps/place/41%C2%B001%2716.7%22N+8%C2%B022%2755.8%22W/@41.02131,-8.3828171,153m/data=!3m2!1e3!4b1!4m3!8m2!3d41.02131!4d-8.382172'
  })
});

export function buildWhatsAppUrl(message = '', phoneNumber = SITE_CONFIG.contact.whatsappNumber) {
  const normalizedNumber = String(phoneNumber || '').replace(/\D/g, '');
  if (!normalizedNumber || /^0+$/.test(normalizedNumber)) return '';
  const destination = `https://wa.me/${normalizedNumber}`;
  return message ? `${destination}?text=${encodeURIComponent(message)}` : destination;
}

export function applySiteConfig(root = document, dictionary = {}) {
  const valueMap = {
    address: SITE_CONFIG.property.address,
    email: SITE_CONFIG.contact.email,
    phone: SITE_CONFIG.contact.phoneDisplay
  };

  root.querySelectorAll('[data-site-value]').forEach((element) => {
    const value = valueMap[element.dataset.siteValue];
    if (value !== undefined) element.textContent = value;
  });

  const linkMap = {
    maps: SITE_CONFIG.property.mapsUrl,
    review: SITE_CONFIG.property.reviewUrl,
    email: SITE_CONFIG.contact.email ? `mailto:${SITE_CONFIG.contact.email}` : '',
    phone: SITE_CONFIG.contact.phoneHref ? `tel:${SITE_CONFIG.contact.phoneHref}` : '',
    facebook: SITE_CONFIG.social.facebook,
    instagram: SITE_CONFIG.social.instagram,
    creator: SITE_CONFIG.creator.url,
    checkoutWaste: SITE_CONFIG.guestStay.checkoutWasteMapUrl
  };

  root.querySelectorAll('[data-site-link]').forEach((element) => {
    const href = linkMap[element.dataset.siteLink];
    if (href) element.setAttribute('href', href);
    else element.removeAttribute('href');
    element.hidden = !href;
  });

  root.querySelectorAll('[data-load-map]').forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = 'true';
    button.addEventListener('click', () => {
      const frame = button.closest('.map-embed-card')?.querySelector('[data-site-src="mapsEmbed"]');
      if (!frame) return;
      frame.src = SITE_CONFIG.property.mapsEmbedUrl;
      frame.hidden = false;
      button.parentElement.hidden = true;
    });
  });

  const whatsappMessage = dictionary.footer?.whatsappMessage || '';
  root.querySelectorAll('[data-site-whatsapp]').forEach((element) => {
    const message = element.dataset.whatsappMessage || whatsappMessage;
    const href = buildWhatsAppUrl(message);
    if (href) element.setAttribute('href', href);
    else element.removeAttribute('href');
    element.hidden = !href;
  });

  root.querySelectorAll('[data-site-copy]').forEach((element) => {
    const value = valueMap[element.dataset.siteCopy];
    if (value !== undefined) element.dataset.copyValue = value;
    element.hidden = !value;
  });

  root.querySelectorAll('.footer-contact').forEach((group) => {
    group.hidden = !SITE_CONFIG.contact.email && !SITE_CONFIG.contact.phoneHref;
  });
}
