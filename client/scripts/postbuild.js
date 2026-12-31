// Vercel serves dist/404.html with a real 404 status for any path that
// isn't a known route. The React app inside renders the not-found page.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/404.html');
