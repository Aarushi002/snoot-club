import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDb } from './lib/db.js';
import bookings from './routes/bookings.js';
import staff from './routes/staff.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Behind Vercel's proxy; needed so rate limits key on the real client IP.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use(['/api/bookings', '/api/staff'], async (req, res, next) => {
    try {
      await connectDb();
      next();
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/bookings', bookings);
  app.use('/api/staff', staff);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  // Express only treats a handler as an error handler when it takes four arguments.
  app.use((err, req, res, _next) => {
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON' });
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
    console.error('[api]', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please call us instead.' });
  });

  return app;
}
