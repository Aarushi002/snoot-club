import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import './snoot.css';

const COATS = {
  honey: { fur: '#f4b66a', ear: '#b86a2e', patch: '#d98a45' },
  cream: { fur: '#fbe3bd', ear: '#e0a970', patch: '#efc28c' },
  cocoa: { fur: '#a8683d', ear: '#6b3c1f', patch: '#8a522c' },
  grey: { fur: '#cfd3d6', ear: '#8c949a', patch: '#aab1b6' },
};

/**
 * The studio mascot. Pupils follow the pointer, ears flop on hover,
 * and it blinks on its own. `mood="lost"` tilts the head for the 404 page.
 */
export default function Snoot({ coat = 'honey', mood = 'happy', track = true, className = '', label }) {
  const ref = useRef(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 260, damping: 18 });
  const y = useSpring(py, { stiffness: 260, damping: 18 });
  const c = COATS[coat] ?? COATS.honey;

  useEffect(() => {
    if (!track) return undefined;
    const onMove = (e) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height * 0.45);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 400);
      px.set((dx / dist) * 5.5 * reach);
      py.set((dy / dist) * 4.5 * reach);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [track, px, py]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 220 220"
      className={`snoot snoot--${mood} ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className="snoot__head" strokeLinejoin="round" strokeLinecap="round">
        <g className="snoot__ear snoot__ear--l">
          <path
            d="M62 62c-22-6-40 10-44 38-4 26 4 50 18 54 13 4 22-12 28-32 6-22 10-54-2-60Z"
            fill={c.ear}
            stroke="#1e1a16"
            strokeWidth="5"
          />
        </g>
        <g className="snoot__ear snoot__ear--r">
          <path
            d="M158 62c22-6 40 10 44 38 4 26-4 50-18 54-13 4-22-12-28-32-6-22-10-54 2-60Z"
            fill={c.ear}
            stroke="#1e1a16"
            strokeWidth="5"
          />
        </g>

        <path
          d="M110 44c42 0 66 28 66 66 0 42-28 70-66 70s-66-28-66-70c0-38 24-66 66-66Z"
          fill={c.fur}
          stroke="#1e1a16"
          strokeWidth="5"
        />
        <path d="M136 62c14 2 26 14 26 30 0 10-10 14-20 10-12-4-18-18-16-28 1-8 4-12 10-12Z" fill={c.patch} />
        <path d="M100 47c2-8 8-12 14-10M110 46c4-7 11-9 16-6" fill="none" stroke="#1e1a16" strokeWidth="4.5" />

        <ellipse cx="74" cy="128" rx="11" ry="7" fill="#ff7fbf" opacity="0.55" />
        <ellipse cx="146" cy="128" rx="11" ry="7" fill="#ff7fbf" opacity="0.55" />

        <g className="snoot__eyes">
          <ellipse cx="84" cy="104" rx="11" ry="12" fill="#fffdf8" stroke="#1e1a16" strokeWidth="4" />
          <ellipse cx="136" cy="104" rx="11" ry="12" fill="#fffdf8" stroke="#1e1a16" strokeWidth="4" />
          <motion.g style={{ x, y }}>
            <circle cx="84" cy="105" r="6.5" fill="#1e1a16" />
            <circle cx="136" cy="105" r="6.5" fill="#1e1a16" />
            <circle cx="86.5" cy="102.5" r="2.2" fill="#fffdf8" />
            <circle cx="138.5" cy="102.5" r="2.2" fill="#fffdf8" />
          </motion.g>
        </g>

        <path
          d="M110 120c22 0 38 12 38 28 0 16-16 26-38 26s-38-10-38-26c0-16 16-28 38-28Z"
          fill="#fff4e0"
          stroke="#1e1a16"
          strokeWidth="4.5"
        />
        <path d="M98 131c0-5 6-7 12-7s12 2 12 7c0 6-6 10-12 10s-12-4-12-10Z" fill="#1e1a16" />
        <ellipse cx="105" cy="129" rx="3.4" ry="2" fill="#fffdf8" opacity="0.8" />

        {mood === 'lost' ? (
          <path d="M96 160c8-6 20-6 28 0" fill="none" stroke="#1e1a16" strokeWidth="4.5" />
        ) : (
          <>
            <path
              className="snoot__tongue"
              d="M102 154c0 12 3 20 8 20s8-8 8-20Z"
              fill="#ff6fb0"
              stroke="#1e1a16"
              strokeWidth="4"
            />
            <path
              d="M110 141v11M110 152c-5 6-14 6-18 0M110 152c5 6 14 6 18 0"
              fill="none"
              stroke="#1e1a16"
              strokeWidth="4.5"
            />
          </>
        )}

        <path d="M70 172c26 14 54 14 80 0l-6 20c-20 18-48 18-68 0Z" fill="#ff4fa3" stroke="#1e1a16" strokeWidth="4.5" />
        <circle cx="96" cy="184" r="3" fill="#fffdf8" />
        <circle cx="118" cy="188" r="3" fill="#fffdf8" />
        <circle cx="132" cy="180" r="3" fill="#fffdf8" />
      </g>
    </svg>
  );
}
