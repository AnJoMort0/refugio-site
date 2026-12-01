import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { addDays, diffCalendarDays, formatDateKey, getPropertyDateKey, monthDayOrdinal, parseDateKey } from '../public/js/utils/date.js';
import { calculateReservationTotals, csvEscape, dateRangeOverlaps, findReservationConflicts, generateGuestMessage, makeId } from '../public/js/admin/admin-logic.js';
import { getEffectivePricesForDate, getGroupDiscount, pricingRuleTouchesDate } from '../public/js/services/pricing-promotions.js';
import { calculateGiftRewardDiscount } from '../public/js/services/discount-gifts.js';
import { safeHttpsUrl } from '../public/js/utils/url.js';

test('calendar dates reject rollover, timestamps and noncanonical inputs', () => {
  for (const value of ['', null, '2026-02-31', '2026-02-29', '2026-13-01', '2026-01-00', '2026-1-01', '2026-01-01T00:00:00Z', 'garbage']) {
    assert.equal(parseDateKey(value), null, String(value));
  }
  assert.equal(formatDateKey(parseDateKey('2028-02-29')), '2028-02-29');
  assert.equal(formatDateKey(parseDateKey('0099-01-02')), '0099-01-02');
  assert.equal(formatDateKey(addDays(parseDateKey('2028-02-28'), 2)), '2028-03-01');
  assert.equal(monthDayOrdinal('02-31'), 0);
  assert.equal(monthDayOrdinal('02-29'), 60);
  assert.equal(diffCalendarDays('invalid', '2026-01-01'), 0);
});

test('nights remain calendar days across Lisbon daylight-saving transitions', () => {
  const script = `import { diffCalendarDays } from './public/js/utils/date.js'; console.log(JSON.stringify([diffCalendarDays('2027-03-27', '2027-03-29'), diffCalendarDays('2027-10-30', '2027-11-01')]));`;
  for (const timezone of ['Europe/Lisbon', 'America/New_York', 'Pacific/Auckland']) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], { env: { ...process.env, TZ: timezone }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), [2, 2], timezone);
  }
});

test('property today follows Lisbon rather than the visitor timezone', () => {
  assert.equal(getPropertyDateKey(new Date('2027-07-01T23:30:00Z')), '2027-07-02');
  assert.equal(getPropertyDateKey(new Date('2027-01-01T23:30:00Z')), '2027-01-01');
});

test('admin reminders, rates, earnings and promotions use the property day and month', () => {
  const script = `
    const RealDate = Date;
    let now = RealDate.parse('2027-07-01T23:30:00Z');
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [now])); }
      static now() { return now; }
    };
    const { generateGuestMessage, getHourlyRate, calculateEmployeeEarnings } = await import('./public/js/admin/admin-logic.js');
    const { findRelevantLimitedTimePromotion } = await import('./public/js/services/pricing-promotions.js');
    const state = {
      property: {}, pricing: { adultNight: 70, childNight: 65 },
      workSessions: [
        { employeeId: 'test', date: '2027-07-31', start: '2027-07-31T10:00:00Z', end: '2027-07-31T11:00:00Z', rateSnapshot: 10 },
        { employeeId: 'test', date: '2027-08-01', start: '2027-08-01T10:00:00Z', end: '2027-08-01T11:00:00Z', rateSnapshot: 20 }
      ]
    };
    const reservation = { stay: { checkIn: '2027-07-01', checkOut: '2027-07-03' }, guests: { adults: 2 }, preferredLanguage: 'en' };
    const catalog = {
      templates: [{ id: 'test', body: { en: '{checkOutTimeLine}' } }],
      snippets: { checkOutTimeRequest: { en: '{when}' }, checkoutWhenTomorrow: { en: 'Tomorrow' }, checkoutWhenDate: { en: 'Date' } }
    };
    const hourlyRate = getHourlyRate({ hourlyRates: [{ from: '2027-07-01', rate: 10 }, { from: '2027-07-02', rate: 20 }] });
    const expiredPromotion = findRelevantLimitedTimePromotion({ adultNight: 70, childNight: 65, seasons: [
      { kind: 'dated', startDate: '2027-07-01', endDate: '2027-07-01', adultNight: 50 }
    ] });
    const summerReminder = generateGuestMessage(reservation, state, 'test', catalog);
    now = RealDate.parse('2027-07-31T23:30:00Z');
    const earnings = calculateEmployeeEarnings(state, 'test');
    now = RealDate.parse('2027-12-31T23:30:00Z');
    reservation.stay = { checkIn: '2027-12-30', checkOut: '2028-01-01' };
    const newYearReminder = generateGuestMessage(reservation, state, 'test', catalog);
    console.log(JSON.stringify([hourlyRate, earnings, summerReminder, newYearReminder, expiredPromotion]));
  `;
  for (const timezone of ['Europe/Lisbon', 'America/New_York', 'Pacific/Auckland']) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], { env: { ...process.env, TZ: timezone }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), [20, 20, 'Tomorrow', 'Tomorrow', null], timezone);
  }
});

test('adjacent stays can turn over and only blocking reservations conflict', () => {
  const stay = { checkIn: '2027-05-01', checkOut: '2027-05-03' };
  assert.equal(dateRangeOverlaps(stay.checkIn, stay.checkOut, '2027-05-03', '2027-05-05'), false);
  assert.equal(dateRangeOverlaps(stay.checkIn, stay.checkOut, '2027-05-02', '2027-05-04'), true);
  assert.equal(dateRangeOverlaps('bad', stay.checkOut, stay.checkIn, stay.checkOut), false);
  assert.equal(dateRangeOverlaps(stay.checkOut, stay.checkIn, stay.checkIn, stay.checkOut), false);
  const state = { reservations: ['awaiting_payment', 'confirmed', 'checked_in', 'cancelled', 'request', 'checked_out', 'no_show'].map((status) => ({ id: status, status, stay })) };
  assert.deepEqual(findReservationConflicts(state, { stay }).map(({ id }) => id), ['awaiting_payment', 'confirmed', 'checked_in']);
  assert.deepEqual(findReservationConflicts(state, { stay }, 'confirmed').map(({ id }) => id), ['awaiting_payment', 'checked_in']);
});

test('dated prices override recurring prices per field and admin agrees with public prices', () => {
  const state = { pricing: {
    adultNight: 70, childNight: 65, minimumPaidAdults: 2, bikeDay: 5, securityDeposit: 200,
    seasons: [
      { kind: 'recurring', startMonthDay: '04-01', endMonthDay: '09-30', adultNight: 75, childNight: 60 },
      { kind: 'dated', startDate: '2027-05-01', endDate: '2027-05-02', adultNight: 80 }
    ]
  } };
  assert.deepEqual(getEffectivePricesForDate(state.pricing, '2027-05-01'), { adultNight: 80, childNight: 60 });
  assert.deepEqual(getEffectivePricesForDate({ ...state.pricing, seasons: [
    { kind: 'dated', startDate: '2027-05-01', endDate: '2027-05-02', adultNight: 0, childNight: 0 }
  ] }, '2027-05-01'), { adultNight: 0, childNight: 0 });
  const reservation = { stay: { checkIn: '2027-05-01', checkOut: '2027-05-03' }, guests: { adults: 2, children: 1 }, pricing: { adultNight: 70, childNight: 65 }, extras: {} };
  assert.equal(calculateReservationTotals(reservation, state).total, 440);
  assert.equal(calculateReservationTotals({ ...reservation, guests: { adults: 1, children: 0 } }, state).total, 320);
  assert.equal(pricingRuleTouchesDate({ kind: 'recurring', startMonthDay: '12-20', endMonthDay: '01-05' }, '2027-01-02'), true);
  assert.equal(pricingRuleTouchesDate({ kind: 'recurring', startMonthDay: '02-31', endMonthDay: '03-04' }, '2027-03-03'), false);
  assert.equal(pricingRuleTouchesDate({ startDate: '2027-05-01', endDate: '2027-05-02' }, '2027-05-40'), false);
});

test('a configured zero security deposit is not replaced in guest messages', () => {
  const state = { property: {}, pricing: { adultNight: 70, childNight: 65, securityDeposit: 0 } };
  const reservation = { stay: { checkIn: '2027-05-01', checkOut: '2027-05-03' }, guests: { adults: 2 }, preferredLanguage: 'pt' };
  const catalog = {
    templates: [{ id: 'test', body: { pt: '{depositReminder}' } }],
    snippets: { depositReminder: { pt: 'Depósito: {amount}' } }
  };
  assert.equal(generateGuestMessage(reservation, state, 'test', catalog), 'Depósito: 0€');
});

test('highest qualifying active group tier applies and never discounts beyond accommodation', () => {
  const pricing = { groupDiscounts: [{ minGuests: 4, amountPerNight: 5 }, { minGuests: 5, amountPerNight: 50, active: false }, { minGuests: 6, amountPerNight: 10 }] };
  assert.equal(getGroupDiscount(pricing, 3, 2, 600), 0);
  assert.equal(getGroupDiscount(pricing, 5, 2, 600), 10);
  assert.equal(getGroupDiscount(pricing, 6, 2, 600), 20);
  assert.equal(getGroupDiscount(pricing, 6, 2, 12), 12);
});

test('gift discounts cap at actual accommodation guests, nights and bike rental', () => {
  const result = calculateGiftRewardDiscount({ guests: 4, nights: 4, bikes: 5, bikeDays: 5 }, { nightGuestRates: [[70, 65], [80, 65]], bikeCount: 2, bikeRentalDays: 1, bikeDayPrice: 5 });
  assert.deepEqual(result.applied, { guests: 2, nights: 2, bikes: 2, bikeDays: 1 });
  assert.equal(result.amount, 290);
  assert.equal(calculateGiftRewardDiscount({ guests: 1, nights: 1 }, { nightGuestRates: [[70, 65], [80, 65]] }).amount, 70);
});

test('gifts respect remaining category values after other reductions without spilling into bikes', () => {
  const context = {
    nightGuestRates: [[70, 70, 70, 70], [70, 70, 70, 70]],
    bikeCount: 2, bikeRentalDays: 1, bikeDayPrice: 5,
    accommodationValue: 550, bikeValue: 10
  };
  const accommodationGift = calculateGiftRewardDiscount({ guests: 4, nights: 2 }, context);
  assert.equal(accommodationGift.accommodationAmount, 550);
  assert.equal(accommodationGift.bikeAmount, 0);
  assert.equal(accommodationGift.amount, 550);
  const combinedGift = calculateGiftRewardDiscount({ guests: 4, nights: 2, bikes: 4, bikeDays: 4 }, { ...context, bikeValue: 4 });
  assert.equal(combinedGift.accommodationAmount, 550);
  assert.equal(combinedGift.bikeAmount, 4);
  assert.equal(combinedGift.amount, 554);
  assert.equal(calculateGiftRewardDiscount({ guests: 4, nights: 2, bikes: 2, bikeDays: 1 }, { ...context, accommodationValue: 0, bikeValue: 0 }).amount, 0);
});

test('record identifiers cannot collide after an earlier record was deleted', () => {
  const year = new Date().getFullYear();
  const records = [{ id: `RES-${year}-0001` }, { id: `RES-${year}-0003` }];
  assert.equal(makeId('RES', records), `RES-${year}-0004`);
});

test('CSV report cells quote separators and neutralize formula-like guest input', () => {
  assert.equal(csvEscape('ordinary name'), 'ordinary name');
  assert.equal(csvEscape('Name; "quoted"\r\nnext'), '"Name; ""quoted""\r\nnext"');
  for (const value of ['=1+1', '+351000000000', '-2+3', '@SUM(A1)', '\t=1+1', '\r=1+1', '  =1+1', '＝1+1']) {
    assert.ok(csvEscape(value).startsWith('"\t'), JSON.stringify(value));
  }
  assert.equal(csvEscape(-12.5), '-12.5');
});

test('listing links cannot use script schemes or embedded credentials', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,test', 'https://user:password@example.com/', 'not a URL']) assert.equal(safeHttpsUrl(value), '');
  assert.equal(safeHttpsUrl('https://www.google.com/maps?q=Pedorido'), 'https://www.google.com/maps?q=Pedorido');
});
