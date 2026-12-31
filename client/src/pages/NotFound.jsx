import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta.js';
import Snoot from '../components/Snoot.jsx';
import { Arrow } from '../components/Icons.jsx';
import '../styles/pages.css';

export default function NotFound() {
  usePageMeta('Page not found');

  useEffect(() => {
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex';
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  return (
    <div className="page-pad">
      <div className="wrap lost">
        <div className="lost__dog">
          <Snoot mood="lost" coat="grey" />
        </div>
        <p className="lost__code" aria-hidden="true">
          4<span>0</span>4
        </p>
        <h1>this page wandered off</h1>
        <p>Probably chasing a squirrel. Let’s get you somewhere useful.</p>
        <div className="lost__ctas">
          <Link to="/" className="btn">
            Back home <Arrow />
          </Link>
          <Link to="/services" className="btn btn--light">
            See prices
          </Link>
        </div>
      </div>
    </div>
  );
}
