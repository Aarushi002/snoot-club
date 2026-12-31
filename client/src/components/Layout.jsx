import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BUSINESS } from '@shared/business.js';
import { HOURS } from '@shared/catalog.js';
import { to12h } from '../lib/format.js';
import { Insta, Mail, Paw, Phone, Pin } from './Icons.jsx';
import Snoot from './Snoot.jsx';
import './layout.css';

const NAV = [
  { to: '/services', label: 'Services & prices' },
  { to: '/book', label: 'Book' },
  { to: '/status', label: 'Check a request' },
  { to: '/contact', label: 'Contact' },
];

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Snoot Club home">
      <span className="logo__badge">
        <Snoot track={false} />
      </span>
      <span className="logo__word">
        snoot<span>club</span>
      </span>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className={`header ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
        <div className="wrap header__inner">
          <Logo />
          <nav className="nav" aria-label="Main">
            {NAV.filter((item) => item.to !== '/book').map((item) => (
              <NavLink key={item.to} to={item.to} className="nav__link">
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header__actions">
            <Link to="/book" className="btn btn--pink btn--sm header__cta">
              <Paw width="18" height="18" /> Book a groom
            </Link>
            <button
              type="button"
              className={`burger ${open ? 'is-open' : ''}`}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Outside the header: its backdrop-filter would trap a fixed overlay. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 92% 2rem)' }}
            animate={{ clipPath: 'circle(150% at 92% 2rem)' }}
            exit={{ clipPath: 'circle(0% at 92% 2rem)' }}
            transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Mobile">
              {[{ to: '/', label: 'Home' }, ...NAV].map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, type: 'spring', stiffness: 300, damping: 22 }}
                >
                  <NavLink to={item.to} end className="mobile-menu__link">
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <a className="mobile-menu__phone" href={BUSINESS.phoneHref}>
              <Phone /> {BUSINESS.phone}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <p className="footer__big" aria-hidden="true">
            stay
            <br />
            fluffy.
          </p>
          <p className="footer__note">
            {BUSINESS.name} is a small grooming studio in East Austin. Appointments are by request and we confirm each
            one personally.
          </p>
        </div>

        <div>
          <h2 className="footer__h">Find us</h2>
          <ul className="footer__list">
            <li>
              <Pin />
              <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer">
                {BUSINESS.street}
                <br />
                {BUSINESS.city}
              </a>
            </li>
            <li>
              <Phone />
              <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>
            </li>
            <li>
              <Mail />
              <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
            </li>
            <li>
              <Insta />
              <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer">
                {BUSINESS.instagramHandle}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer__h">Hours</h2>
          <dl className="footer__hours">
            {HOURS.map((h) => (
              <div key={h.day}>
                <dt>{h.day}</dt>
                <dd>{h.open ? `${to12h(h.open)} – ${to12h(h.close)}` : 'closed (nap day)'}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="footer__h">Pages</h2>
          <ul className="footer__links">
            <li>
              <Link to="/services">Services & prices</Link>
            </li>
            <li>
              <Link to="/book">Request an appointment</Link>
            </li>
            <li>
              <Link to="/status">Check a request</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer__base">
        <span>
          © {new Date().getFullYear()} {BUSINESS.name}
        </span>
        <Link to="/staff" className="footer__staff">
          Staff
        </Link>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  // Hold on to the outgoing page so it doesn't swap content mid-exit.
  const outlet = useOutlet();
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
    </>
  );
}
