import { HOURS, SERVICES } from '@shared/catalog.js';

export const money = (n) => `$${n}`;

export const fromPrice = (service) => Math.min(...Object.values(service.prices));

export const lowestPrice = Math.min(...SERVICES.map(fromPrice));

export function to12h(time) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, '0')}${suffix}` : `${hour}${suffix}`;
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function isoLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dateBounds(windowDays) {
  const min = new Date();
  min.setDate(min.getDate() + 1);
  const max = new Date();
  max.setDate(max.getDate() + windowDays);
  return { min: isoLocal(min), max: isoLocal(max) };
}

export function isClosedDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return !HOURS[(day + 6) % 7].open;
}

// Studio runs on Austin time no matter where the visitor is.
export function openNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type)?.value;
  const today = HOURS.find((h) => h.day === get('weekday'));
  const now = `${get('hour')}:${get('minute')}`;
  if (!today?.open) return { open: false, today };
  return { open: now >= today.open && now < today.close, today };
}
