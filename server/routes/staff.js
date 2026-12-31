import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { Booking } from '../models/Booking.js';
import { checkStaffPassword, clearSession, issueSession, requireStaff } from '../lib/auth.js';
import { fieldErrors, staffDecision, staffLogin } from '../lib/schemas.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/login', loginLimiter, async (req, res) => {
  const parsed = staffLogin.safeParse(req.body);
  if (!parsed.success || !(await checkStaffPassword(parsed.data.password))) {
    console.warn(`[staff] failed sign-in from ${req.ip}`);
    return res.status(401).json({ error: 'Wrong password' });
  }
  issueSession(res);
  return res.json({ ok: true });
});

router.post('/logout', (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get('/session', requireStaff, (req, res) => res.json({ ok: true }));

const STATUSES = new Set(['pending', 'confirmed', 'declined', 'cancelled']);

router.get('/bookings', requireStaff, async (req, res) => {
  const filter = {};
  const status = String(req.query.status ?? '');
  if (STATUSES.has(status)) filter.status = status;

  const docs = await Booking.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  res.json(docs);
});

router.patch('/bookings/:id', requireStaff, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' });

  const parsed = staffDecision.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: 'Invalid update', fields: fieldErrors(parsed.error) });

  const update = { ...parsed.data, decidedAt: parsed.data.status === 'pending' ? null : new Date() };
  const doc = await Booking.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
    runValidators: true,
  }).lean();
  if (!doc) return res.status(404).json({ error: 'Not found' });
  return res.json(doc);
});

export default router;
