import { z } from 'zod';
import {
  ADD_ONS,
  ANY_GROOMER,
  BOOKING_WINDOW_DAYS,
  GROOMERS,
  HANDOFF_SLOTS,
  HOURS,
  SERVICES,
  SIZES,
} from '../../shared/catalog.js';

const ids = (list) => list.map((x) => x.id);

const text = (max) => z.string({ error: 'Required' }).trim().max(max);

// Only plain characters people actually put in names. Blocks markup
// outright rather than trusting every place it might get rendered.
const plainName = (max) =>
  text(max)
    .min(1, 'Required')
    .regex(/^[\p{L}\p{M}0-9 .,'&()-]+$/u, 'Letters, numbers and basic punctuation only');

const isoDay = z
  .string({ error: 'Pick a date' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1) return false;

    const today = new Date();
    const startOfToday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    const diffDays = (date.getTime() - startOfToday) / 86_400_000;
    // A day of slack each side so visitors in any timezone can pick "tomorrow".
    if (diffDays < 0 || diffDays > BOOKING_WINDOW_DAYS + 1) return false;

    // Sunday in the HOURS table has no open time.
    const weekday = HOURS[(date.getUTCDay() + 6) % 7];
    return Boolean(weekday.open);
  }, `Choose an open day from tomorrow up to ${BOOKING_WINDOW_DAYS} days out`);

const contact = {
  dogName: plainName(40),
  ownerName: plainName(80),
  email: z.email('Enter a valid email').max(120),
  phone: z
    .string({ error: 'Required' })
    .trim()
    .regex(/^[+()\d .-]{7,20}$/, 'Enter a valid phone number'),
  notes: text(600).optional().default(''),
  addOns: z
    .array(z.enum(ids(ADD_ONS)))
    .max(ADD_ONS.length)
    .optional()
    .default([]),
  // Honeypot. Real people never see this field; the route quietly drops
  // anything that fills it in.
  website: z.string().max(200).optional(),
};

const service = z.enum(ids(SERVICES), { message: 'Pick a service' });

export const sizeFlow = z.object({
  flow: z.literal('size'),
  service,
  dogSize: z.enum(ids(SIZES), { message: 'Pick a size' }),
  preferredDate: isoDay,
  ...contact,
});

export const groomerFlow = z.object({
  flow: z.literal('groomer'),
  service,
  groomer: z.enum([...ids(GROOMERS), ANY_GROOMER], { message: 'Pick a groomer' }),
  preferredDate: isoDay,
  ...contact,
});

export const handoffFlow = z.object({
  flow: z.literal('handoff'),
  service,
  breed: plainName(60),
  preferredDate: isoDay,
  handoffType: z.enum(['dropoff', 'pickup'], { message: 'Drop-off or pickup?' }),
  handoffTime: z.enum(HANDOFF_SLOTS, { message: 'Pick a time' }),
  ...contact,
});

export const bookingRequest = z.discriminatedUnion('flow', [sizeFlow, groomerFlow, handoffFlow]);

export const statusLookup = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SC-[A-Z0-9]{6}$/, 'That code looks off'),
  email: z.email().max(120),
});

export const staffDecision = z.object({
  status: z.enum(['confirmed', 'declined', 'pending', 'cancelled']),
  confirmedSlot: text(40).optional(),
  staffNote: text(400).optional(),
});

export const staffLogin = z.object({
  password: z.string().min(1).max(200),
});

export function fieldErrors(zodError) {
  const out = {};
  for (const issue of zodError.issues) {
    const key = issue.path[0] ?? 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
