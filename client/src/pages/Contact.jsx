import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOURS } from '@shared/catalog.js';
import { BUSINESS } from '@shared/business.js';
import { openNow, to12h } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import Reveal from '../components/Reveal.jsx';
import { Arrow, Clock, Insta, Mail, Phone, Pin } from '../components/Icons.jsx';
import '../styles/pages.css';

function OpenBadge() {
  const [state, setState] = useState(openNow);
  useEffect(() => {
    const t = setInterval(() => setState(openNow()), 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className={`open-badge ${state.open ? 'is-open' : ''}`}>
      <span className="open-badge__dot" />
      {state.open ? `open now, till ${to12h(state.today.close)}` : 'closed right now'}
    </span>
  );
}

const CARDS = [
  {
    icon: <Phone />,
    label: 'Call or text',
    value: BUSINESS.phone,
    href: BUSINESS.phoneHref,
    tone: 'pink',
  },
  {
    icon: <Mail />,
    label: 'Email',
    value: BUSINESS.email,
    href: `mailto:${BUSINESS.email}`,
    tone: 'sky',
  },
  {
    icon: <Pin />,
    label: 'Visit',
    value: `${BUSINESS.street}, ${BUSINESS.city}`,
    href: BUSINESS.mapsUrl,
    external: true,
    tone: 'lime',
  },
  {
    icon: <Insta />,
    label: 'Instagram',
    value: BUSINESS.instagramHandle,
    href: BUSINESS.instagram,
    external: true,
    tone: 'butter',
  },
];

export default function Contact() {
  usePageMeta('Contact & hours', `Phone, email, address and opening hours for ${BUSINESS.name} in East Austin.`);
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <div className="page-pad">
      <div className="wrap contact">
        <Reveal className="section-head">
          <OpenBadge />
          <h1>say hi.</h1>
          <p>Questions about a cut, a quote for a matted coat, or just want to check we’re a good fit? Reach out.</p>
        </Reveal>

        <div className="contact__grid">
          {CARDS.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.07}>
              <a
                href={c.href}
                className={`contact-card card tone-${c.tone}`}
                {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="contact-card__icon">{c.icon}</span>
                <span className="contact-card__label">{c.label}</span>
                <span className="contact-card__value">{c.value}</span>
                <Arrow className="contact-card__arrow" />
              </a>
            </Reveal>
          ))}
        </div>

        <div className="contact__lower">
          <Reveal className="hours card">
            <h2>
              <Clock /> hours
            </h2>
            <table>
              <caption className="sr-only">Opening hours</caption>
              <tbody>
                {HOURS.map((h, i) => (
                  <tr key={h.day} className={i === todayIdx ? 'is-today' : ''}>
                    <th scope="row">
                      {h.day}
                      {i === todayIdx && <span className="hours__today">today</span>}
                    </th>
                    <td>{h.open ? `${to12h(h.open)} – ${to12h(h.close)}` : 'closed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="hours__note">Last full groom starts 2 hours before close.</p>
          </Reveal>

          <Reveal className="getting-here card" delay={0.1}>
            <h2>getting here</h2>
            <p>
              We’re on East 6th. Drop-offs take about five minutes: we’ll go over the cut, check the coat and send you
              off with an estimated pickup time.
            </p>
            <p>Keep your dog leashed coming in. Some of our guests are small and very opinionated.</p>
            <div className="getting-here__ctas">
              <a href={BUSINESS.mapsUrl} className="btn btn--sm btn--light" target="_blank" rel="noopener noreferrer">
                Open in Maps <Arrow />
              </a>
              <Link to="/book" className="btn btn--sm btn--pink">
                Request a groom <Arrow />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
