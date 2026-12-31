import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const seed = [
  { left: 6, size: 38, delay: 0, dur: 11 },
  { left: 18, size: 22, delay: 3, dur: 9 },
  { left: 31, size: 54, delay: 6, dur: 14 },
  { left: 47, size: 26, delay: 1.5, dur: 10 },
  { left: 58, size: 44, delay: 8, dur: 13 },
  { left: 71, size: 18, delay: 4, dur: 8 },
  { left: 82, size: 60, delay: 2, dur: 15 },
  { left: 92, size: 30, delay: 7, dur: 11 },
];

let nextId = seed.length;

/** Soap bubbles drifting upward. Tap one and it pops (then a new one floats in). */
export default function Bubbles() {
  const [bubbles, setBubbles] = useState(() => seed.map((b, id) => ({ ...b, id })));
  const [pops, setPops] = useState([]);

  const pop = useCallback((bubble, e) => {
    const host = e.currentTarget.parentElement.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    const popId = nextId++;
    setPops((p) => [
      ...p,
      { id: popId, x: r.left - host.left + r.width / 2, y: r.top - host.top + r.height / 2, size: bubble.size },
    ]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== popId)), 600);

    setBubbles((list) =>
      list.map((b) =>
        b.id === bubble.id
          ? { ...b, id: nextId++, left: Math.round(4 + Math.random() * 90), delay: 0.4 + Math.random() * 2 }
          : b,
      ),
    );
  }, []);

  return (
    <div className="bubbles" aria-hidden="true">
      {bubbles.map((b) => (
        <span
          key={b.id}
          className="bubble"
          onPointerDown={(e) => pop(b, e)}
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.dur}s`,
          }}
        />
      ))}
      <AnimatePresence>
        {pops.map((p) => (
          <motion.span
            key={p.id}
            className="bubble-pop"
            style={{ left: p.x, top: p.y, width: p.size * 1.6, height: p.size * 1.6 }}
            initial={{ scale: 0.4, opacity: 1 }}
            animate={{ scale: 1.2, opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
