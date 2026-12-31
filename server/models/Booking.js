import crypto from 'node:crypto';
import mongoose from 'mongoose';

// No 0/O/1/I so codes read cleanly over the phone.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeReference() {
  const bytes = crypto.randomBytes(6);
  let out = '';
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `SC-${out}`;
}

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    flow: { type: String, enum: ['size', 'groomer', 'handoff'], required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'declined', 'cancelled'],
      default: 'pending',
      index: true,
    },

    service: { type: String, required: true },
    addOns: { type: [String], default: [] },
    preferredDate: { type: String, required: true }, // YYYY-MM-DD, studio local day

    dogSize: String,
    groomer: String,
    breed: String,
    handoffType: { type: String, enum: ['dropoff', 'pickup'] },
    handoffTime: String,

    dogName: { type: String, required: true },
    ownerName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    notes: String,

    staffNote: String,
    confirmedSlot: String,
    decidedAt: Date,
  },
  { timestamps: true },
);

bookingSchema.index({ createdAt: -1 });

export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
