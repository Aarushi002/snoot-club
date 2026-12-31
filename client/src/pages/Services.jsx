import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ADD_ONS, SERVICES, SIZES } from '@shared/catalog.js';
import { money } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import Reveal from '../components/Reveal.jsx';
import { Arrow, Check, Sparkle } from '../components/Icons.jsx';
import '../styles/services.css';

function SizePicker({ value, onChange }) {
  return (
    <LayoutGroup id="size-picker">
      <div className="size-picker" role="radiogroup" aria-label="Dog size">
        {SIZES.map((s) => {
          const active = s.id === value;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`size-picker__opt ${active ? 'is-active' : ''}`}
              onClick={() => onChange(s.id)}
            >
              {active && (
                <motion.span
                  layoutId="size-pill"
                  className="size-picker__pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="size-picker__label">{s.label}</span>
              <span className="size-picker__range">{s.range}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function Price({ value }) {
  return (
    <span className="price-flip">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-70%', opacity: 0, rotate: -8 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: '70%', opacity: 0, rotate: 8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
        >
          {money(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Services() {
  usePageMeta(
    'Services & prices',
    'Every Snoot Club service and price by dog size: full grooms, bath & fluff, de-shedding, puppy intros and add-ons.',
  );
  const [size, setSize] = useState('small');
  const current = SIZES.find((s) => s.id === size);

  return (
    <div className="page-pad">
      <section className="wrap services-hero">
        <Reveal className="section-head">
          <p className="eyebrow">
            <Sparkle width="18" height="18" /> price list
          </p>
          <h1>pick a size, see the price.</h1>
          <p>
            Prices are set by weight so you know where you stand. Heavy matting or a very anxious pup can add time, and
            we’ll always tell you before we start.
          </p>
        </Reveal>
      </section>

      <div className="wrap">
        <div className="services-sticky">
          <SizePicker value={size} onChange={setSize} />
          <p className="services-hint">
            {current.label} means {current.range}, think {current.example}.
          </p>
        </div>

        <section className="svc-list" aria-label="Services">
          {SERVICES.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.04}>
              <article className={`svc-row tone-${s.color}`} id={s.id}>
                <div className="svc-row__main">
                  <div className="svc-row__head">
                    <h2>{s.name}</h2>
                    {s.popular && <span className="svc-row__badge">most booked</span>}
                  </div>
                  <p className="svc-row__blurb">{s.blurb}</p>
                  <ul className="svc-row__incl">
                    {s.includes.map((item) => (
                      <li key={item}>
                        <Check /> {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="svc-row__side">
                  <p className="svc-row__price" aria-live="polite">
                    <Price value={s.prices[size]} />
                    <span className="svc-row__per">{current.label.toLowerCase()} dog</span>
                  </p>
                  <p className="svc-row__time">{s.duration}</p>
                  <table className="svc-row__table">
                    <caption className="sr-only">{s.name} price by size</caption>
                    <tbody>
                      {SIZES.map((z) => (
                        <tr key={z.id} className={z.id === size ? 'is-current' : ''}>
                          <th scope="row">{z.label}</th>
                          <td>{money(s.prices[z.id])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Link to={`/book?service=${s.id}&size=${size}`} className="btn btn--sm">
                    Request this <Arrow />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </section>
      </div>

      <section className="wrap addons" aria-labelledby="addons-title">
        <Reveal className="section-head">
          <h2 id="addons-title">extras</h2>
          <p>Add any of these to a service. Same price for every size.</p>
        </Reveal>
        <ul className="addons__grid">
          {ADD_ONS.map((a, i) => (
            <Reveal as="li" key={a.id} delay={i * 0.04} className="addon">
              <span>{a.name}</span>
              <strong>+{money(a.price)}</strong>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="wrap fine-print" aria-labelledby="fine-title">
        <Reveal className="fine-print__box">
          <h2 id="fine-title">the small print</h2>
          <ul>
            <li>Vaccines (rabies, DHPP, Bordetella) must be current.</li>
            <li>Matting beyond light tangles is billed as de-matting time, quoted before we start.</li>
            <li>Free cancellation up to 24 hours ahead.</li>
            <li>Prices don’t include tax. Tips are never expected and always appreciated by the team.</li>
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
