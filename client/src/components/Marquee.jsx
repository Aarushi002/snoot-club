import { Paw } from './Icons.jsx';
import './marquee.css';

export default function Marquee({ items, tone = 'butter', tilt = -2, reverse = false }) {
  const row = (hidden) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <li key={text}>
          {text}
          <Paw />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee-clip">
      <div className={`marquee tone-${tone} ${reverse ? 'marquee--reverse' : ''}`} style={{ '--tilt': `${tilt}deg` }}>
        <div className="marquee__track">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
