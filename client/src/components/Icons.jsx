// Hand-drawn style icons. Stroke follows currentColor.
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const Arrow = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p} className={`arrow ${p.className ?? ''}`}>
    <path d="M4 12.5c5-.6 10-.4 15 0M13.5 6.5c2 2 4 3.8 5.8 6-1.9 1.9-3.8 3.8-5.6 5.8" />
  </svg>
);

export const Paw = (p) => (
  <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false" {...p}>
    <g fill="currentColor">
      <ellipse cx="16" cy="21.5" rx="7" ry="6" />
      <ellipse cx="7.5" cy="13.5" rx="3" ry="3.8" transform="rotate(-18 7.5 13.5)" />
      <ellipse cx="12.5" cy="7.8" rx="3" ry="3.9" transform="rotate(-6 12.5 7.8)" />
      <ellipse cx="19.5" cy="7.8" rx="3" ry="3.9" transform="rotate(6 19.5 7.8)" />
      <ellipse cx="24.5" cy="13.5" rx="3" ry="3.8" transform="rotate(18 24.5 13.5)" />
    </g>
  </svg>
);

export const Scissors = (p) => (
  <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false" {...p}>
    <g stroke="#1e1a16" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 27 40 9M18 21l22 18" fill="none" />
      <circle cx="11" cy="16" r="6" fill="#ffa6d2" />
      <circle cx="11" cy="32" r="6" fill="#ffa6d2" />
      <circle cx="22" cy="24" r="1.6" fill="#1e1a16" />
    </g>
  </svg>
);

export const Bone = (p) => (
  <svg viewBox="0 0 64 32" width="60" height="30" aria-hidden="true" focusable="false" {...p}>
    <path
      d="M14 9.5c-2.5-5.5-11-4-11 2 0 2.4 1.4 3.8 3 4.5-1.6.7-3 2.1-3 4.5 0 6 8.5 7.5 11 2h36c2.5 5.5 11 4 11-2 0-2.4-1.4-3.8-3-4.5 1.6-.7 3-2.1 3-4.5 0-6-8.5-7.5-11-2Z"
      fill="#ffe066"
      stroke="#1e1a16"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const Sparkle = ({ color = '#ff4fa3', ...p }) => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false" {...p}>
    <path
      d="M20 3c1.3 8.6 3.6 12.5 17 17-13.4 4.5-15.7 8.4-17 17-1.3-8.6-3.6-12.5-17-17C16.4 15.5 18.7 11.6 20 3Z"
      fill={color}
      stroke="#1e1a16"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const Bubble = ({ size = 40, ...p }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" focusable="false" {...p}>
    <circle cx="20" cy="20" r="17" fill="rgba(155,215,255,.35)" stroke="#1e1a16" strokeWidth="2.2" />
    <path d="M11 15c1.5-3.4 4-5 7-5.6" fill="none" stroke="#fffdf8" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const Phone = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M6.5 3.5h3l1.5 4.2-2 1.4a11 11 0 0 0 5.9 5.9l1.4-2 4.2 1.5v3c0 1.2-1 2.1-2.2 2C10.6 18.9 5.1 13.4 4.5 5.7c-.1-1.2.8-2.2 2-2.2Z" />
  </svg>
);

export const Mail = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="3" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
);

export const Pin = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.8" r="2.4" />
  </svg>
);

export const Clock = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const Insta = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </svg>
);

export const Check = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} strokeWidth="3" {...p}>
    <path d="m5 12.5 4.2 4L19 7" />
  </svg>
);

export const Squiggle = ({ color = '#ff4fa3' }) => (
  <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path
      d="M2 9c12-8 22 6 34 0s22-8 34 0 22 6 34 0 22-8 34 0 22 6 34 0 18-6 26-2"
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);
