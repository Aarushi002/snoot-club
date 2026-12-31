import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ADD_ONS, groomerById, serviceById, sizeById } from '@shared/catalog.js';
import { api } from '../lib/api.js';
import { prettyDate, to12h } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import { TextField } from '../components/Field.jsx';
import '../styles/book.css';
import '../styles/pages.css';
import '../styles/staff.css';

const FILTERS = ['pending', 'confirmed', 'declined', 'cancelled', 'all'];
const FLOW_LABEL = { size: 'by size', groomer: 'by groomer', handoff: 'hand-off' };

function Login({ onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/staff/login', { method: 'POST', body: { password } });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="staff-login card" onSubmit={submit}>
      <h1>staff only</h1>
      <p>Sign in to review and confirm appointment requests.</p>
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="book__alert" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={busy || !password}>
        {busy ? 'Checking…' : 'Sign in'}
      </button>
    </form>
  );
}

function detailLine(b) {
  if (b.flow === 'size') return sizeById(b.dogSize)?.label ?? b.dogSize;
  if (b.flow === 'groomer') return b.groomer === 'no-preference' ? 'Any groomer' : groomerById(b.groomer)?.name;
  return `${b.breed} · ${b.handoffType === 'pickup' ? 'pickup' : 'drop-off'} ${to12h(b.handoffTime)}`;
}

function Row({ booking, onSaved }) {
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(booking.confirmedSlot ?? '');
  const [note, setNote] = useState(booking.staffNote ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const decide = async (status) => {
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/staff/bookings/${booking._id}`, {
        method: 'PATCH',
        body: { status, confirmedSlot: slot, staffNote: note },
      });
      onSaved(updated);
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const addOns = ADD_ONS.filter((a) => booking.addOns?.includes(a.id)).map((a) => a.name);

  return (
    <motion.li layout className={`req req--${booking.status}`}>
      <button type="button" className="req__head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="req__date">{prettyDate(booking.preferredDate)}</span>
        <span className="req__main">
          <strong>{booking.dogName}</strong> · {serviceById(booking.service)?.name ?? booking.service}
          <small>
            {FLOW_LABEL[booking.flow]} · {detailLine(booking)}
          </small>
        </span>
        <span className={`status-pill status-pill--${booking.status}`}>{booking.status}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="req__body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="req__inner">
              <dl className="req__facts">
                <div>
                  <dt>Owner</dt>
                  <dd>{booking.ownerName}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${booking.email}`}>{booking.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${booking.phone}`}>{booking.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt>Code</dt>
                  <dd>{booking.reference}</dd>
                </div>
                {addOns.length > 0 && (
                  <div>
                    <dt>Add-ons</dt>
                    <dd>{addOns.join(', ')}</dd>
                  </div>
                )}
                <div>
                  <dt>Sent</dt>
                  <dd>{new Date(booking.createdAt).toLocaleString()}</dd>
                </div>
              </dl>
              {booking.notes && <p className="req__notes">{booking.notes}</p>}

              <div className="grid-2">
                <TextField
                  label="Confirmed time"
                  placeholder="e.g. Tue Jan 14, 10am with Maya"
                  maxLength={40}
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                />
                <TextField
                  label="Note to customer"
                  maxLength={400}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              {error && <p className="book__alert">{error}</p>}
              <div className="req__actions">
                <button
                  type="button"
                  className="btn btn--sm btn--butter"
                  disabled={busy}
                  onClick={() => decide('confirmed')}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  className="btn btn--sm btn--light"
                  disabled={busy}
                  onClick={() => decide('declined')}
                >
                  Decline
                </button>
                {booking.status !== 'pending' && (
                  <button
                    type="button"
                    className="btn btn--sm btn--light"
                    disabled={busy}
                    onClick={() => decide('pending')}
                  >
                    Back to pending
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function Staff() {
  usePageMeta('Staff');
  const [authed, setAuthed] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex, nofollow';
    document.head.appendChild(tag);
    api('/staff/session')
      .then(() => setAuthed(true))
      .catch(() => setAuthed(false));
    return () => tag.remove();
  }, []);

  const load = useCallback(async () => {
    setError('');
    try {
      const q = filter === 'all' ? '' : `?status=${filter}`;
      setItems(await api(`/staff/bookings${q}`));
    } catch (err) {
      if (err.status === 401) setAuthed(false);
      setError(err.message);
    }
  }, [filter]);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  const logout = async () => {
    await api('/staff/logout', { method: 'POST' }).catch(() => {});
    setAuthed(false);
    setItems([]);
  };

  const onSaved = (updated) =>
    setItems((list) =>
      filter === 'all' || updated.status === filter
        ? list.map((b) => (b._id === updated._id ? updated : b))
        : list.filter((b) => b._id !== updated._id),
    );

  if (authed === null) return <div className="page-pad" />;

  return (
    <div className="page-pad">
      <div className="wrap staff">
        {!authed ? (
          <Login onDone={() => setAuthed(true)} />
        ) : (
          <>
            <div className="staff__bar">
              <h1>requests</h1>
              <button type="button" className="btn btn--sm btn--light" onClick={logout}>
                Sign out
              </button>
            </div>
            <div className="staff__filters" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  className={`chip ${filter === f ? 'is-on' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
              <button type="button" className="chip" onClick={load}>
                refresh
              </button>
            </div>
            {error && <p className="book__alert">{error}</p>}
            {items.length === 0 ? (
              <p className="staff__empty">Nothing here. Enjoy the quiet.</p>
            ) : (
              <ul className="staff__list">
                {items.map((b) => (
                  <Row key={b._id} booking={b} onSaved={onSaved} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
