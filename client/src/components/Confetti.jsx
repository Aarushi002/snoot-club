import { useMemo } from 'react';
import { motion } from 'motion/react';

const COLORS = ['#ff4fa3', '#ffe066', '#9bd7ff', '#c8f169', '#ff8a3d'];

export default function Confetti({ count = 34 }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 140 + Math.random() * 180;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 60,
          r: Math.random() * 540 - 270,
          color: COLORS[i % COLORS.length],
          shape: i % 3,
          delay: Math.random() * 0.12,
        };
      }),
    [count],
  );

  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b) => (
        <motion.span
          key={b.id}
          className={`confetti__bit confetti__bit--${b.shape}`}
          style={{ background: b.color }}
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 120], scale: [0, 1, 0.9], rotate: b.r, opacity: [1, 1, 0] }}
          transition={{ duration: 1.6, delay: b.delay, ease: [0.2, 0.8, 0.4, 1] }}
        />
      ))}
    </div>
  );
}
