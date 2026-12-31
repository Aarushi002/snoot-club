import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingRequest, statusLookup } from '../lib/schemas.js';

function openDayFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

const contact = {
  dogName: 'Biscuit',
  ownerName: 'Jo Park',
  email: 'jo@example.com',
  phone: '(512) 555-0100',
};

test('accepts each of the three booking flows', () => {
  const date = openDayFromNow(5);
  const flows = [
    { flow: 'size', service: 'full-groom', dogSize: 'large', preferredDate: date, ...contact },
    { flow: 'groomer', service: 'bath-fluff', groomer: 'no-preference', preferredDate: date, ...contact },
    {
      flow: 'handoff',
      service: 'deshed',
      breed: 'Australian Shepherd',
      handoffType: 'pickup',
      handoffTime: '16:00',
      preferredDate: date,
      ...contact,
    },
  ];
  for (const body of flows) assert.equal(bookingRequest.safeParse(body).success, true, body.flow);
});

test('rejects a flow that is missing its own field', () => {
  const res = bookingRequest.safeParse({
    flow: 'size',
    service: 'full-groom',
    preferredDate: openDayFromNow(5),
    ...contact,
  });
  assert.equal(res.success, false);
});

test('rejects past dates, Sundays and dates too far out', () => {
  const base = { flow: 'size', service: 'full-groom', dogSize: 'small', ...contact };
  const sunday = new Date();
  sunday.setUTCDate(sunday.getUTCDate() + ((7 - sunday.getUTCDay()) % 7 || 7));
  for (const preferredDate of ['2020-01-01', sunday.toISOString().slice(0, 10), openDayFromNow(200), '2027-02-30']) {
    assert.equal(bookingRequest.safeParse({ ...base, preferredDate }).success, false, preferredDate);
  }
});

test('rejects markup and operator objects', () => {
  const date = openDayFromNow(5);
  const base = { flow: 'size', service: 'full-groom', dogSize: 'small', preferredDate: date, ...contact };
  assert.equal(bookingRequest.safeParse({ ...base, dogName: '<img src=x onerror=alert(1)>' }).success, false);
  assert.equal(bookingRequest.safeParse({ ...base, email: { $ne: null } }).success, false);
  assert.equal(bookingRequest.safeParse({ ...base, service: 'free-groom' }).success, false);
  assert.equal(statusLookup.safeParse({ reference: { $gt: '' }, email: 'a@b.co' }).success, false);
});

test('keeps the honeypot value so the route can spot bots', () => {
  const body = {
    flow: 'size',
    service: 'full-groom',
    dogSize: 'small',
    preferredDate: openDayFromNow(5),
    ...contact,
    website: 'spam.example',
  };
  const res = bookingRequest.safeParse(body);
  assert.equal(res.success, true);
  assert.equal(res.data.website, 'spam.example');
});
