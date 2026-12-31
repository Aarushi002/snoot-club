import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Reveal from './Reveal.jsx';
import './faq.css';

const QUESTIONS = [
  {
    q: 'Is my request a confirmed appointment?',
    a: 'Not yet. Requests land with us first, we check the schedule and then reach out to lock in an exact time. You can check where your request stands any time with the code you get after submitting.',
  },
  {
    q: 'What vaccines do you need?',
    a: 'Rabies, DHPP and Bordetella, all current. Bring or email proof before the first visit.',
  },
  {
    q: 'How long will my dog be with you?',
    a: 'Each service lists a time range. Big double coats and full haircuts sit at the top of it. We text when they’re ready so nobody waits around.',
  },
  {
    q: 'My dog is matted. Is that okay?',
    a: 'Yes. Light mats are worked out with the de-matting add-on. If mats are tight to the skin, the kind thing is a short shave-down so the coat can start fresh. We’ll always talk to you before clipping.',
  },
  {
    q: 'My dog gets nervous. Can you still groom them?',
    a: 'Mention it in the notes. We can book a quieter time slot, take breaks, and split the groom across two shorter visits if that goes better.',
  },
  {
    q: 'What if I need to cancel?',
    a: 'Call or email at least 24 hours ahead and there’s no charge. Same-day cancellations may be charged half the service price.',
  },
];

function Item({ q, a }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`faq__item ${open ? 'is-open' : ''}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          <span>{q}</span>
          <span className="faq__icon" aria-hidden="true" />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="faq__a"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          >
            <p>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  return (
    <section className="faq wrap" aria-labelledby="faq-title">
      <Reveal className="section-head">
        <h2 id="faq-title">good questions</h2>
      </Reveal>
      <Reveal className="faq__list">
        {QUESTIONS.map((item) => (
          <Item key={item.q} {...item} />
        ))}
      </Reveal>
    </section>
  );
}
