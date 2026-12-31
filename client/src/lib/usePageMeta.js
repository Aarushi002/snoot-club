import { useEffect } from 'react';

const SUFFIX = 'Snoot Club';

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : `${SUFFIX} · Dog Grooming Studio in East Austin`;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    }
  }, [title, description]);
}
