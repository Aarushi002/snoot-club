import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  ADD_ONS,
  ANY_GROOMER,
  BOOKING_WINDOW_DAYS,
  GROOMERS,
  HANDOFF_SLOTS,
  SERVICES,
  SIZES,
  groomerById,
  serviceById,
  sizeById,
} from '@shared/catalog.js';
import { BUSINESS } from '@shared/business.js';
import { api } from '../lib/api.js';
import { dateBounds, fromPrice, isClosedDay, money, prettyDate, to12h } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import { ChoiceGroup, ErrorText, TextField } from '../components/Field.jsx';
import Confetti from '../components/Confetti.jsx';
import Snoot from '../components/Snoot.jsx';
import { Arrow, Check, Paw } from '../components/Icons.jsx';
import '../styles/book.css';

const FLOWS = [
  { id: 'size', label: 'By dog size', short: 'Size' },
  { id: 'groomer', label: 'Pick a groomer', short: 'Groomer' },
  { id: 'handoff', label: 'Pickup / drop-off', short: 'Hand-off' },
];

const BREEDS = [
  'Mixed breed',
  'Goldendoodle',
  'Labradoodle',
  'Golden Retriever',
  'Labrador Retriever',
  'Poodle (Toy)',
  'Poodle (Miniature)',
  'Poodle (Standard)',
  'French Bulldog',
  'Shih Tzu',
  'Yorkshire Terrier',
  'Maltese',
  'Cavalier King Charles Spaniel',
  'Cocker Spaniel',
  'Bichon Frise',
  'Pomeranian',
  'Corgi',
  'Australian Shepherd',
  'Bernese Mountain Dog',
  'Siberian Husky',
  'German Shepherd',
  'Schnauzer',
  'Havanese',
  'Dachshund',
  'Beagle',
  'Newfoundland',
  'Great Pyrenees',
  'Samoyed',
  'Westie',
];

const EMPTY = {
  service: '',
  dogSize: '',
  groomer: '',
  breed: '',
  handoffType: 'dropoff',
  handoffTime: '',
  preferredDate: '',
  addOns: [],
  dogName: '',
  ownerName: '',
  email: '',
  phone: '',
  notes: '',
  website: '',
};

const REQUIRED = {
  size: ['service', 'dogSize', 'preferredDate'],
  groomer: ['service', 'groomer', 'preferredDate'],
  handoff: ['service', 'breed', 'preferredDate', 'handoffType', 'handoffTime'],
};
const CONTACT_REQUIRED = ['dogName', 'ownerName', 'email', 'phone'];

const LABELS = {
  service: 'Pick a service',
  dogSize: 'Pick a size',
  groomer: 'Pick a groomer (or no preference)',
  breed: 'Tell us the breed',
  preferredDate: 'Pick a date',
  handoffTime: 'Pick a time',
  dogName: 'Required',
  ownerName: 'Required',
  email: 'Required',
  phone: 'Required',
};

function validate(flow, form) {
  const errors = {};
  for (const key of [...REQUIRED[flow], ...CONTACT_REQUIRED]) {
    if (!String(form[key] ?? '').trim()) errors[key] = LABELS[key] ?? 'Required';
  }
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'That email looks off';
  if (form.preferredDate && isClosedDay(form.preferredDate))
    errors.preferredDate = 'We’re closed Sundays, pick another day';
  return errors;
}

function payloadFor(flow, form) {
  const common = {
    flow,
    service: form.service,
    preferredDate: form.preferredDate,
    addOns: form.addOns,
    dogName: form.dogName,
    ownerName: form.ownerName,
    email: form.email,
    phone: form.phone,
    notes: form.notes,
    website: form.website,
  };
  if (flow === 'size') return { ...common, dogSize: form.dogSize };
  if (flow === 'groomer') return { ...common, groomer: form.groomer };
  return { ...common, breed: form.breed, handoffType: form.handoffType, handoffTime: form.handoffTime };
}

function Tabs({ flow, onChange }) {
  return (
    <LayoutGroup id="flow-tabs">
      <div className="flow-tabs" role="tablist" aria-label="How do you want to book?">
        {FLOWS.map((f, i) => {
          const active = f.id === flow;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              id={`tab-${f.id}`}
              aria-selected={active}
              aria-controls="booking-panel"
              className={`flow-tab ${active ? 'is-active' : ''}`}
              onClick={() => onChange(f.id)}
            >
              {active && (
                <motion.span
                  layoutId="flow-pill"
                  className="flow-tab__pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="flow-tab__n">{i + 1}</span>
              <span className="flow-tab__label">{f.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function Summary({ flow, form }) {
  const service = serviceById(form.service);
  const size = sizeById(form.dogSize);
  const groomer = form.groomer === ANY_GROOMER ? { name: 'Whoever’s free' } : groomerById(form.groomer);
  const addOns = ADD_ONS.filter((a) => form.addOns.includes(a.id));
  const addOnTotal = addOns.reduce((sum, a) => sum + a.price, 0);

  let estimate = null;
  if (service && flow === 'size' && size) estimate = service.prices[size.id] + addOnTotal;

  const rows = [
    ['Service', service?.name],
    flow === 'size' && ['Size', size && `${size.label} (${size.range})`],
    flow === 'groomer' && ['Groomer', groomer?.name],
    flow === 'handoff' && ['Breed', form.breed],
    ['Date', form.preferredDate && prettyDate(form.preferredDate)],
    flow === 'handoff' && [
      form.handoffType === 'pickup' ? 'Pickup' : 'Drop-off',
      form.handoffTime && to12h(form.handoffTime),
    ],
    ['Pup', form.dogName],
  ].filter(Boolean);

  return (
    <aside className="summary" aria-label="Your request so far">
      <div className="summary__dog" aria-hidden="true">
        <Snoot coat={form.dogSize === 'xl' ? 'cocoa' : form.dogSize === 'large' ? 'honey' : 'cream'} />
      </div>
      <h2 className="summary__title">your request</h2>
      <dl className="summary__rows">
        {rows.map(([k, v]) => (
          <div key={k} className={v ? 'is-set' : ''}>
            <dt>{k}</dt>
            <dd>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={v || 'empty'}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {v || '—'}
                </motion.span>
              </AnimatePresence>
            </dd>
          </div>
        ))}
      </dl>
      {addOns.length > 0 && (
        <ul className="summary__addons">
          {addOns.map((a) => (
            <li key={a.id}>+ {a.name}</li>
          ))}
        </ul>
      )}
      <div className="summary__total">
        <span>{estimate != null ? 'Estimate' : 'Starts at'}</span>
        <strong>
          {estimate != null
            ? money(estimate)
            : service
              ? money(fromPrice(service) + addOnTotal)
              : money(Math.min(...SERVICES.map(fromPrice)))}
        </strong>
      </div>
      <p className="summary__note">Final price is confirmed when we book you in.</p>
    </aside>
  );
}

function Success({ reference, email, onReset }) {
  const [copied, setCopied] = useState(false);
  const heading = useRef(null);
  useEffect(() => heading.current?.focus(), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the code is still on screen */
    }
  };

  return (
    <motion.div
      className="success"
      initial={{ scale: 0.85, opacity: 0, rotate: -3 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 180, damping: 14 }}
    >
      <Confetti />
      <div className="success__dog">
        <Snoot />
      </div>
      <h2 tabIndex={-1} ref={heading}>
        request sent!
      </h2>
      <p>
        We’ll check the schedule and reach out to <strong>{email}</strong> to confirm an exact time. Nothing’s booked
        until you hear from us.
      </p>
      <div className="success__code">
        <span>your code</span>
        <strong>{reference}</strong>
        <button type="button" className="btn btn--light btn--sm" onClick={copy}>
          {copied ? (
            <>
              <Check /> copied
            </>
          ) : (
            'copy'
          )}
        </button>
      </div>
      <div className="success__actions">
        <Link to={`/status?ref=${reference}`} className="btn btn--pink">
          Check status <Arrow />
        </Link>
        <button type="button" className="btn btn--light" onClick={onReset}>
          Book another dog
        </button>
      </div>
    </motion.div>
  );
}

export default function Book() {
  usePageMeta(
    'Request an appointment',
    'Request a grooming appointment at Snoot Club by dog size, by groomer, or by pickup and drop-off time.',
  );
  const [params, setParams] = useSearchParams();
  const initialFlow = FLOWS.some((f) => f.id === params.get('flow')) ? params.get('flow') : 'size';
  const [flow, setFlow] = useState(initialFlow);

  const [form, setForm] = useState(() => ({
    ...EMPTY,
    service: serviceById(params.get('service')) ? params.get('service') : '',
    dogSize: sizeById(params.get('size')) ? params.get('size') : '',
    groomer: groomerById(params.get('groomer')) ? params.get('groomer') : '',
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const panel = useRef(null);

  const bounds = useMemo(() => dateBounds(BOOKING_WINDOW_DAYS), []);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };
  const onInput = (key) => (e) => set(key)(e.target.value);

  const changeFlow = (next) => {
    setFlow(next);
    setErrors({});
    setFormError('');
    const p = new URLSearchParams(params);
    p.set('flow', next);
    setParams(p, { replace: true });
  };

  const toggleAddOn = (id) =>
    setForm((f) => ({ ...f, addOns: f.addOns.includes(id) ? f.addOns.filter((x) => x !== id) : [...f.addOns, id] }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(flow, form);
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError('A few things need filling in.');
      requestAnimationFrame(() => panel.current?.querySelector('[aria-invalid="true"], .has-error input')?.focus());
      return;
    }

    setSending(true);
    try {
      const res = await api('/bookings', { method: 'POST', body: payloadFor(flow, form) });
      setDone({ reference: res.reference, email: form.email });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.fields ?? {});
      setFormError(err.message);
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setForm((f) => ({ ...EMPTY, ownerName: f.ownerName, email: f.email, phone: f.phone }));
    setDone(null);
  };

  const serviceOptions = SERVICES.map((s) => ({ value: s.id, label: s.name, tone: s.color, s }));

  return (
    <div className="page-pad book">
      <div className="wrap">
        <header className="book__head">
          <p className="eyebrow">
            <span className="dot" /> requests are confirmed by a human
          </p>
          <h1>
            book a <span className="nowrap">glow-up</span>
          </h1>
          <p className="book__lede">
            Choose how you want to book, fill in the bits we need, and we’ll get back to you to lock it in. Rather talk?{' '}
            <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>
          </p>
        </header>

        <AnimatePresence mode="wait">
          {done ? (
            <Success key="done" {...done} onReset={reset} />
          ) : (
            <motion.div key="form" exit={{ opacity: 0, scale: 0.96 }} className="book__layout">
              <div className="book__main">
                <Tabs flow={flow} onChange={changeFlow} />

                <form
                  id="booking-panel"
                  role="tabpanel"
                  aria-labelledby={`tab-${flow}`}
                  className="book__form card"
                  onSubmit={submit}
                  noValidate
                  ref={panel}
                >
                  <section className="book__step">
                    <h2 className="book__step-title">
                      <span>1</span> the groom
                    </h2>

                    <ChoiceGroup
                      legend="Service"
                      name="service"
                      value={form.service}
                      onChange={set('service')}
                      error={errors.service}
                      options={serviceOptions}
                      render={({ s }) => (
                        <>
                          <span className="choice__title">{s.name}</span>
                          <span className="choice__meta">
                            {flow === 'size' && form.dogSize
                              ? money(s.prices[form.dogSize])
                              : `from ${money(fromPrice(s))}`}{' '}
                            · {s.duration}
                          </span>
                        </>
                      )}
                    />

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={flow}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.22 }}
                        className="book__flow-fields"
                      >
                        {flow === 'size' && (
                          <ChoiceGroup
                            legend="Dog size"
                            name="dogSize"
                            value={form.dogSize}
                            onChange={set('dogSize')}
                            error={errors.dogSize}
                            columns="4"
                            options={SIZES.map((z) => ({ value: z.id, label: z.label, z }))}
                            render={({ z }) => (
                              <>
                                <span className={`size-dot size-dot--${z.id}`} aria-hidden="true">
                                  <Paw />
                                </span>
                                <span className="choice__title">{z.label}</span>
                                <span className="choice__meta">{z.range}</span>
                              </>
                            )}
                          />
                        )}

                        {flow === 'groomer' && (
                          <ChoiceGroup
                            legend="Groomer"
                            name="groomer"
                            value={form.groomer}
                            onChange={set('groomer')}
                            error={errors.groomer}
                            columns="4"
                            options={[
                              ...GROOMERS.map((g) => ({ value: g.id, label: g.name, tone: g.color, g })),
                              { value: ANY_GROOMER, label: 'No preference', tone: 'butter' },
                            ]}
                            render={({ g, label }) => (
                              <>
                                <span className="choice__avatar" aria-hidden="true">
                                  {g ? g.name[0] : '?'}
                                </span>
                                <span className="choice__title">{label}</span>
                                <span className="choice__meta">{g ? g.specialty : 'First free chair'}</span>
                              </>
                            )}
                          />
                        )}

                        {flow === 'handoff' && (
                          <div className="handoff">
                            <TextField
                              label="Breed"
                              hint="Mixes are great, just tell us the main ones."
                              list="breed-list"
                              autoComplete="off"
                              maxLength={60}
                              value={form.breed}
                              onChange={onInput('breed')}
                              error={errors.breed}
                              placeholder="e.g. Golden Retriever"
                            />
                            <datalist id="breed-list">
                              {BREEDS.map((b) => (
                                <option key={b} value={b} />
                              ))}
                            </datalist>

                            <fieldset className="choices">
                              <legend>I want to choose my…</legend>
                              <div className="toggle" role="radiogroup">
                                {[
                                  ['dropoff', 'Drop-off time'],
                                  ['pickup', 'Pickup time'],
                                ].map(([v, l]) => (
                                  <label key={v} className={`toggle__opt ${form.handoffType === v ? 'is-on' : ''}`}>
                                    <input
                                      type="radio"
                                      name="handoffType"
                                      value={v}
                                      checked={form.handoffType === v}
                                      onChange={() => set('handoffType')(v)}
                                    />
                                    {form.handoffType === v && (
                                      <motion.span layoutId="handoff-pill" className="toggle__pill" />
                                    )}
                                    <span>{l}</span>
                                  </label>
                                ))}
                              </div>
                            </fieldset>

                            <fieldset className={`choices ${errors.handoffTime ? 'has-error' : ''}`}>
                              <legend>{form.handoffType === 'pickup' ? 'Pickup' : 'Drop-off'} time</legend>
                              <div className="slots">
                                {HANDOFF_SLOTS.map((t) => (
                                  <label key={t} className={`slot ${form.handoffTime === t ? 'is-checked' : ''}`}>
                                    <input
                                      type="radio"
                                      name="handoffTime"
                                      value={t}
                                      checked={form.handoffTime === t}
                                      onChange={() => set('handoffTime')(t)}
                                    />
                                    {to12h(t)}
                                  </label>
                                ))}
                              </div>
                              <ErrorText id="handoff-err" error={errors.handoffTime} />
                            </fieldset>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    <TextField
                      label="Preferred date"
                      type="date"
                      min={bounds.min}
                      max={bounds.max}
                      value={form.preferredDate}
                      onChange={onInput('preferredDate')}
                      error={errors.preferredDate}
                      hint="Mon to Sat, up to 90 days out. We’ll offer the nearest slot if that day’s full."
                      className="field--date"
                    />

                    <fieldset className="choices">
                      <legend>Add-ons (optional)</legend>
                      <div className="chips">
                        {ADD_ONS.map((a) => {
                          const on = form.addOns.includes(a.id);
                          return (
                            <label key={a.id} className={`chip ${on ? 'is-on' : ''}`}>
                              <input type="checkbox" checked={on} onChange={() => toggleAddOn(a.id)} />
                              <span className="chip__tick" aria-hidden="true">
                                <Check />
                              </span>
                              {a.name} <em>+{money(a.price)}</em>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </section>

                  <section className="book__step">
                    <h2 className="book__step-title">
                      <span>2</span> you + your dog
                    </h2>
                    <div className="grid-2">
                      <TextField
                        label="Dog’s name"
                        autoComplete="off"
                        maxLength={40}
                        value={form.dogName}
                        onChange={onInput('dogName')}
                        error={errors.dogName}
                      />
                      <TextField
                        label="Your name"
                        autoComplete="name"
                        maxLength={80}
                        value={form.ownerName}
                        onChange={onInput('ownerName')}
                        error={errors.ownerName}
                      />
                      <TextField
                        label="Email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        maxLength={120}
                        value={form.email}
                        onChange={onInput('email')}
                        error={errors.email}
                      />
                      <TextField
                        label="Phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        maxLength={20}
                        value={form.phone}
                        onChange={onInput('phone')}
                        error={errors.phone}
                      />
                    </div>
                    <TextField
                      as="textarea"
                      label="Anything we should know? (optional)"
                      rows={4}
                      maxLength={600}
                      value={form.notes}
                      onChange={onInput('notes')}
                      error={errors.notes}
                      placeholder="Age, temperament, matting, the haircut you have in mind…"
                    />

                    <div className="hp" aria-hidden="true">
                      <label htmlFor="website">Leave this empty</label>
                      <input
                        id="website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={onInput('website')}
                      />
                    </div>
                  </section>

                  <div className="book__submit">
                    <AnimatePresence>
                      {formError && (
                        <motion.p
                          role="alert"
                          className="book__alert"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: [0, -8, 8, -4, 0] }}
                          exit={{ opacity: 0 }}
                        >
                          {formError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <button type="submit" className="btn btn--pink" disabled={sending}>
                      {sending ? 'Sending…' : 'Send request'} {!sending && <Arrow />}
                    </button>
                    <p className="book__privacy">
                      We only use your details to sort out this appointment. No newsletters unless you ask.
                    </p>
                  </div>
                </form>
              </div>

              <Summary flow={flow} form={form} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
