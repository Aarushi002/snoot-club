import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { GROOMERS, SERVICES } from '@shared/catalog.js';
import { BUSINESS } from '@shared/business.js';
import { fromPrice, lowestPrice, money } from '../lib/format.js';
import { usePageMeta } from '../lib/usePageMeta.js';
import Snoot from '../components/Snoot.jsx';
import Bubbles from '../components/Bubbles.jsx';
import Marquee from '../components/Marquee.jsx';
import Reveal from '../components/Reveal.jsx';
import Faq from '../components/Faq.jsx';
import { Arrow, Bone, Bubble, Paw, Scissors, Sparkle, Squiggle } from '../components/Icons.jsx';
import '../styles/home.css';

const WORDS = ['snoots', 'floofs', 'zoomers', 'gremlins', 'besties'];

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <span className="rotator">
      <span className="sr-only">snoots</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          className="rotator__word"
          aria-hidden="true"
          initial={{ y: '90%', rotate: 8, opacity: 0 }}
          animate={{ y: '0%', rotate: -2, opacity: 1 }}
          exit={{ y: '-90%', rotate: -10, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function monthsOpen() {
  const today = new Date();
  // Late in the month, advertise the next two instead.
  const now = today.getDate() > 20 ? new Date(today.getFullYear(), today.getMonth() + 1, 1) : today;
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
  return `${fmt(now)} + ${fmt(next)}`;
}

function Hero() {
  const stage = useRef(null);

  return (
    <section className="hero">
      <Bubbles />
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="dot" /> taking requests for {monthsOpen()}
          </motion.p>

          <h1 className="hero__title">
            <motion.span
              className="hero__line"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 0.15 }}
            >
              fresh cuts
            </motion.span>
            <motion.span
              className="hero__line"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 0.25 }}
            >
              for the
            </motion.span>
            <motion.span
              className="hero__line"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 0.35 }}
            >
              goodest <RotatingWord />
            </motion.span>
          </h1>

          <motion.p
            className="hero__lede"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
          >
            Baths, haircuts, de-sheds and puppy intros in East Austin. Every price is on the menu, sorted by size, so
            you know the number before you walk in.
          </motion.p>

          <motion.div
            className="hero__ctas"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <Link to="/book" className="btn btn--pink">
              Request a groom <Arrow />
            </Link>
            <Link to="/services" className="btn btn--light">
              See prices
            </Link>
          </motion.div>

          <motion.ul
            className="hero__facts"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <li>from {money(lowestPrice)}</li>
            <li>Mon to Sat</li>
            <li>{BUSINESS.street.replace(/^\d+\s/, '')}</li>
          </motion.ul>
        </div>

        <div className="hero__stage" ref={stage}>
          <motion.div
            className="hero__blob"
            initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 13, delay: 0.2 }}
          >
            <Snoot
              className="hero__snoot"
              label="Snoot, the Snoot Club mascot, a happy cartoon dog in a pink bandana"
            />
          </motion.div>

          {[
            { el: <Scissors width="64" height="64" />, cls: 's1', d: 0.5 },
            { el: <Bone width="92" height="46" />, cls: 's2', d: 0.6 },
            { el: <Sparkle width="46" height="46" />, cls: 's3', d: 0.7 },
            { el: <Bubble size={58} />, cls: 's4', d: 0.8 },
            { el: <Sparkle width="30" height="30" color="#c8f169" />, cls: 's5', d: 0.9 },
          ].map(({ el, cls, d }) => (
            <motion.div
              key={cls}
              className={`sticker sticker--${cls}`}
              drag
              dragConstraints={stage}
              dragElastic={0.4}
              dragSnapToOrigin
              whileDrag={{ scale: 1.2, rotate: 12, cursor: 'grabbing' }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 12, delay: d }}
              aria-hidden="true"
            >
              {el}
            </motion.div>
          ))}

          <motion.p
            className="hero__tag"
            initial={{ opacity: 0, rotate: 0 }}
            animate={{ opacity: 1, rotate: -6 }}
            transition={{ delay: 1 }}
            aria-hidden="true"
          >
            psst, drag the stickers
          </motion.p>
        </div>
      </div>
    </section>
  );
}

function ServicesPreview() {
  return (
    <section className="home-services wrap" aria-labelledby="menu-title">
      <Reveal className="section-head">
        <h2 id="menu-title">
          the{' '}
          <span className="squiggle-under">
            menu
            <Squiggle />
          </span>
        </h2>
        <p>Five services, four sizes, zero surprise fees. Prices below are starting points for small dogs.</p>
      </Reveal>

      <div className="bento">
        {SERVICES.map((s, i) => (
          <Reveal
            key={s.id}
            delay={i * 0.06}
            className={`bento__item tone-${s.color} ${i === 0 ? 'bento__item--hero' : ''}`}
          >
            <article className="svc">
              <div className="svc__top">
                {s.popular && <span className="svc__badge">most booked</span>}
                <span className="svc__time">{s.duration}</span>
              </div>
              <h3>{s.name}</h3>
              <p className="svc__blurb">{s.blurb}</p>
              {i === 0 && (
                <ul className="svc__incl">
                  {s.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              <div className="svc__foot">
                <p className="svc__price">
                  <small>from</small> {money(fromPrice(s))}
                </p>
                <Link to={`/book?service=${s.id}`} className="svc__go" aria-label={`Request ${s.name}`}>
                  <Arrow />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
        <Reveal delay={0.32} className="bento__item bento__item--more">
          <Link to="/services" className="bento__more">
            <span>full price list + add-ons</span>
            <Arrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: '01',
    title: 'You send a request',
    body: 'Pick a service, a day, and either your dog’s size, a groomer, or a hand-off time. Takes about a minute.',
  },
  {
    n: '02',
    title: 'We confirm it',
    body: 'A real person checks the book and gets back to you with an exact time.',
  },
  {
    n: '03',
    title: 'Glow-up day',
    body: 'Drop off, grab a coffee, come back to a dog that smells like a bakery and won’t stop showing off.',
  },
];

function HowItWorks() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="how" ref={ref} aria-labelledby="how-title">
      <div className="wrap">
        <Reveal className="section-head">
          <h2 id="how-title">how booking works</h2>
          <p>Online requests are not instant bookings. We look at every one so nobody gets double-booked.</p>
        </Reveal>

        <div className="how__steps">
          <svg className="how__line" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
            <motion.path
              d="M20 60 C 180 -10, 300 130, 500 60 S 820 -10, 980 60"
              fill="none"
              stroke="#1e1a16"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: draw }}
            />
          </svg>
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.12} className="how__step">
              <span className="how__num">{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const WAYS = [
  {
    flow: 'size',
    title: 'By dog size',
    body: 'The quickest one. Service, size, a day you like. We’ll slot you in with whoever’s free.',
    tone: 'butter',
  },
  {
    flow: 'groomer',
    title: 'With a favorite groomer',
    body: 'Already have a person? Ask for them by name and we’ll work around their chair.',
    tone: 'sky',
  },
  {
    flow: 'handoff',
    title: 'Around your schedule',
    body: 'Tell us the breed and when you can drop off or pick up. We’ll build the day around that.',
    tone: 'lime',
  },
];

function WaysToBook() {
  return (
    <section className="ways wrap" aria-labelledby="ways-title">
      <Reveal className="section-head">
        <h2 id="ways-title">three ways to book</h2>
        <p>Same studio, same prices. Choose whichever question you actually know the answer to.</p>
      </Reveal>
      <div className="ways__grid">
        {WAYS.map((w, i) => (
          <Reveal key={w.flow} delay={i * 0.08}>
            <Link to={`/book?flow=${w.flow}`} className={`way card tone-${w.tone}`}>
              <span className="way__num">{i + 1}</span>
              <h3>{w.title}</h3>
              <p>{w.body}</p>
              <span className="way__cta">
                Start <Arrow />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Team() {
  return (
    <section className="team" aria-labelledby="team-title">
      <div className="wrap">
        <Reveal className="section-head">
          <h2 id="team-title">the groom squad</h2>
          <p>
            Ask for any of them by name when you book, or leave it open and we’ll match your dog to the right chair.
          </p>
        </Reveal>
        <div className="team__grid">
          {GROOMERS.map((g, i) => (
            <Reveal key={g.id} delay={i * 0.1}>
              <article className={`groomer card tone-${g.color}`}>
                <div className="groomer__avatar" aria-hidden="true">
                  <span>{g.name[0]}</span>
                  <Paw className="groomer__paw" />
                </div>
                <h3>{g.name}</h3>
                <p className="groomer__role">
                  {g.role} · {g.years} yrs
                </p>
                <p className="groomer__spec">{g.specialty}</p>
                <Link to={`/book?flow=groomer&groomer=${g.id}`} className="groomer__link">
                  Book with {g.name} <Arrow />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="cta wrap">
      <Reveal className="cta__box">
        <div className="cta__dog">
          <Snoot coat="cream" />
        </div>
        <div className="cta__text">
          <h2>your dog’s next glow-up is one form away</h2>
          <p>Send a request now, we’ll confirm a time with you directly.</p>
        </div>
        <Link to="/book" className="btn btn--butter">
          Request a groom <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}

export default function Home() {
  usePageMeta(null);
  return (
    <>
      <Hero />
      <Marquee
        items={[
          'fresh cuts',
          'nails done',
          'zoomies welcome',
          'blueberry facials',
          'bandana included',
          'no rush, ever',
        ]}
      />
      <ServicesPreview />
      <HowItWorks />
      <WaysToBook />
      <Marquee
        tone="pink"
        tilt={1.5}
        reverse
        items={['small dogs', 'big dogs', 'nervous dogs', 'doodles', 'double coats', 'senior dogs', 'puppies']}
      />
      <Team />
      <Faq />
      <Cta />
    </>
  );
}
