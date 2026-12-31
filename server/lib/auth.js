import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const COOKIE = 'sc_staff';
const MAX_AGE_MS = 8 * 60 * 60 * 1000;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  return value;
}

export async function checkStaffPassword(password) {
  const hash = process.env.STAFF_PASSWORD_HASH;
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export function issueSession(res) {
  const token = jwt.sign({ role: 'staff' }, secret(), { expiresIn: MAX_AGE_MS / 1000 });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: MAX_AGE_MS,
    path: '/api',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/api' });
}

export function requireStaff(req, res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: 'Sign in first' });
  try {
    const payload = jwt.verify(token, secret(), { algorithms: ['HS256'] });
    if (payload.role !== 'staff') throw new Error('bad role');
    return next();
  } catch {
    clearSession(res);
    return res.status(401).json({ error: 'Session expired, sign in again' });
  }
}
