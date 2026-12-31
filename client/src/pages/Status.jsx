import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { serviceById } from '@shared/catalog.js';
import { BUSINESS } from '@shared/business.js';
import { api } from '../lib/api.js';
import { prettyDate } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import { TextField } from '../components/Field.jsx';
import { Arrow } from '../components/Icons.jsx';
import Snoot from '../components/Snoot.jsx';
import '../styles/pages.css';
import '../styles/book.css';

const COPY = {
  pending: {
    title: 'in the queue',
    body: 'We’ve got it and haven’t confirmed a time yet. Hang tight.',
    tone: 'butter',
  },
  confirmed: {
    title: 'you’re booked!',
    body: 'See you soon. Bring the treats, we’ll bring the bubbles.',
    tone: 'lime',
  },
  declined: {
    title: 'we couldn’t fit that one',
    body: 'That day didn’t work out. Give us a call or send a new request with another date.',
    tone: 'pink',
  },
  cancelled: { title: 'cancelled', body: 'This request was cancelled. Need a new one?', tone: 'sky' },
};

export default function Status() {
  usePageMeta('Check a request', 'Look up the status of your Snoot Club appointment request.');
  const [params] = useSearchParams();
  const [reference, setReference] = useState(params.get('ref') ?? '');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!reference.trim() || !email.trim()) {
      setError('Enter your code and the email you used.');
      return;
    }
    setLoading(true);
    try {
      setResult(await api('/bookings/status', { method: 'POST', body: { reference, email } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copy = result && (COPY[result.status] ?? COPY.pending);

  return (
    <div className="page-pad">
      <div className="wrap status">
        <div className="status__intro">
          <h1>where’s my request?</h1>
          <p>Pop in the code from your confirmation screen and the email you booked with.</p>
          <form className="status__form card" onSubmit={submit} noValidate>
            <TextField
              label="Request code"
              placeholder="SC-XXXXXX"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={9}
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
            />
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Looking…' : 'Check status'} {!loading && <Arrow />}
            </button>
            {error && (
              <p className="book__alert" role="alert">
                {error}
              </p>
            )}
          </form>
          <p className="status__lost">
            Lost your code? Call <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a> and we’ll find it.
          </p>
        </div>

        <div className="status__result" aria-live="polite">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key={result.reference + result.status}
                className={`status-card tone-${copy.tone}`}
                initial={{ opacity: 0, rotate: 4, y: 30 }}
                animate={{ opacity: 1, rotate: -1.5, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring', stiffness: 160, damping: 15 }}
              >
                <span className={`status-pill status-pill--${result.status}`}>{result.status}</span>
                <h2>{copy.title}</h2>
                <p>{copy.body}</p>
                <dl>
                  <div>
                    <dt>Code</dt>
                    <dd>{result.reference}</dd>
                  </div>
                  <div>
                    <dt>Pup</dt>
                    <dd>{result.dogName}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{serviceById(result.service)?.name ?? result.service}</dd>
                  </div>
                  <div>
                    <dt>Asked for</dt>
                    <dd>{prettyDate(result.preferredDate)}</dd>
                  </div>
                  {result.confirmedSlot && (
                    <div>
                      <dt>Booked for</dt>
                      <dd>{result.confirmedSlot}</dd>
                    </div>
                  )}
                </dl>
                {result.staffNote && <p className="status-card__note">“{result.staffNote}”</p>}
                {(result.status === 'declined' || result.status === 'cancelled') && (
                  <Link to="/book" className="btn btn--light btn--sm">
                    New request <Arrow />
                  </Link>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                className="status__idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Snoot coat="grey" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
