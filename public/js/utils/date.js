export function parseDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

export function formatDateKey(date) {
  const next = new Date(date);
  if (Number.isNaN(next.getTime())) return '';
  next.setHours(0, 0, 0, 0);
  const year = String(next.getFullYear()).padStart(4, '0');
  const month = String(next.getMonth() + 1).padStart(2, '0');
  const day = String(next.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function diffCalendarDays(startDateKey, endDateKey) {
  const start = parseDateKey(startDateKey);
  const end = parseDateKey(endDateKey);
  if (!start || !end) return 0;
  // Count calendar boundaries, independent of the elapsed hours across DST.
  const toCalendarTimestamp = (date) => {
    const utc = new Date(0);
    utc.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    return utc.getTime();
  };
  return (toCalendarTimestamp(end) - toCalendarTimestamp(start)) / 86400000;
}

export function monthDayOrdinal(monthDay) {
  if (typeof monthDay !== 'string' || !/^\d{2}-\d{2}$/.test(monthDay) || !parseDateKey(`2028-${monthDay}`)) return 0;
  return diffCalendarDays('2028-01-01', `2028-${monthDay}`) + 1;
}

const propertyDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

export function getPropertyClock(now = new Date()) {
  const parts = Object.fromEntries(propertyDateFormatter.formatToParts(now)
    .filter((part) => part.type !== 'literal')
    .map((part) => [part.type, part.value]));
  return { dateKey: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour), minute: Number(parts.minute) };
}

export function getPropertyDateKey(now = new Date()) {
  return getPropertyClock(now).dateKey;
}
