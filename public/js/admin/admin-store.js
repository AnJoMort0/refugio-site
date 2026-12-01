import { ADMIN_DATA_VERSION, createInitialAdminState } from './admin-seed.js';
import { normalizeAddress } from '../utils/countries.js';
import { normalizeGiftReward } from '../services/discount-gifts.js';
import { ADMIN_STORAGE_KEY } from '../services/prototype-storage.js';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isRecord(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isValidState(value) {
  return Boolean(
    value &&
    value.version === ADMIN_DATA_VERSION &&
    isRecord(value.property) &&
    isRecord(value.pricing) &&
    ['reservations', 'websiteRequests', 'guests', 'employees', 'workSessions', 'expenses', 'auditLog']
      .every((key) => Array.isArray(value[key]) && value[key].every(isRecord))
  );
}

function normalizeState(value) {
  const state = clone(value);
  state.services = Array.isArray(state.services) ? state.services : [];
  state.pricing ||= {};
  state.pricing.discounts = Array.isArray(state.pricing?.discounts)
    ? state.pricing.discounts.map((discount) => (
        discount.type === 'gift'
          ? { ...discount, gift: normalizeGiftReward(discount.gift) }
          : discount
      ))
    : [];
  state.guests = state.guests.map((guest) => {
    const { nationality, ...guestData } = guest;
    return {
      ...guestData,
      address: normalizeAddress(guest.address, nationality),
      nif: String(guest.nif || ''),
      identityDocumentType: String(guest.identityDocumentType || ''),
      identityDocumentNumber: String(guest.identityDocumentNumber || '')
    };
  });
  state.websiteRequests = state.websiteRequests.map((request) => {
    const { nationality, ...contact } = request.contact || {};
    return {
      ...request,
      contact: {
        ...contact,
        address: normalizeAddress(request.contact?.address, nationality)
      }
    };
  });
  state.reservations = state.reservations.map((reservation) => {
    if (reservation.paymentStatus !== 'deposit_paid') {
      return {
        ...reservation,
        securityDepositPaid: Boolean(reservation.securityDepositPaid)
      };
    }

    return {
      ...reservation,
      paymentStatus: 'paid',
      securityDepositPaid: true
    };
  });

  if (!state.services.some((service) => service.id === 'bikes')) {
    state.services.push({
      id: 'bikes',
      name: 'Bicicletas',
      description: 'Aluguer por bicicleta e por dia.',
      enabled: true,
      price: Number(state.pricing?.bikeDay ?? 5),
      unit: 'bicicleta / dia',
      showOnBooking: true,
      showOnGuestStay: true
    });
  }

  return state;
}

class LocalAdminRepository {
  async load() {
    let raw;
    try {
      raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    } catch (error) {
      throw new Error('Não foi possível ler os dados locais. Verifique se o armazenamento do navegador está disponível.', { cause: error });
    }

    if (raw === null) {
      const initialState = createInitialAdminState();
      await this.save(initialState);
      return initialState;
    }

    try {
      const stored = JSON.parse(raw);
      if (!isValidState(stored)) throw new Error('Formato ou versão incompatível.');
      return normalizeState(stored);
    } catch (error) {
      // Keep the original snapshot intact so it can be recovered or migrated.
      throw new Error('Os dados locais não podem ser abertos. O original foi preservado; exporte o armazenamento do navegador antes de recuperar ou migrar os dados.', { cause: error });
    }
  }

  async save(state) {
    if (!isValidState(state)) throw new Error('Os dados não têm um formato válido. Nada foi guardado.');
    const nextState = {
      ...clone(state),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(nextState));
    } catch (error) {
      throw new Error('Não foi possível guardar os dados locais. Verifique o espaço e as permissões do navegador antes de tentar novamente.', { cause: error });
    }
    return nextState;
  }

  async reset() {
    const initialState = createInitialAdminState();
    await this.save(initialState);
    return initialState;
  }
}

export function createAdminRepository() {
  return new LocalAdminRepository();
}
