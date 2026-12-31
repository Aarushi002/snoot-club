import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { Booking, makeReference } from '../models/Booking.js';
import { bookingRequest, fieldErrors, statusLookup } from '../lib/schemas.js';

const router = Router();

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests from this device. Give us a call instead?' },
});

const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Slow down a little and try again in a few minutes.' },
});

router.post('/', submitLimiter, async (req, res) => {
  const parsed = bookingRequest.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: 'Check the highlighted fields', fields: fieldErrors(parsed.error) });
  }

  const { website, ...data } = parsed.data;

  // Bots that filled the hidden field get a normal-looking reply and nothing is saved.
  if (website) return res.status(201).json({ reference: makeReference(), status: 'pending' });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await Booking.create({ ...data, reference: makeReference() });
      return res.status(201).json({ reference: doc.reference, status: doc.status });
    } catch (err) {
      if (err?.code !== 11000) throw err;
    }
  }
  throw new Error('Could not allocate a booking reference');
});

router.post('/status', lookupLimiter, async (req, res) => {
  const parsed = statusLookup.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: 'Check the code and email' });

  const { reference, email } = parsed.data;
  const doc = await Booking.findOne({ reference, email: email.toLowerCase() })
    .select('reference status service preferredDate dogName confirmedSlot staffNote createdAt -_id')
    .lean();

  // Same answer whether the code is wrong or the email is, so codes can't be probed.
  if (!doc) return res.status(404).json({ error: "We couldn't find a request with those details" });
  return res.json(doc);
});

export default router;
