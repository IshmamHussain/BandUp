// Express application setup: middleware chain, routes, error handling.
// Kept separate from server.js so the app can be imported in tests
// without starting a real HTTP listener.
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { env } from './config/env.js';

import compression from 'compression';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const app = express();

// Compress all JSON responses
app.use(compression());

// Body size limit protects against oversized payloads.
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Basic security headers (a tiny subset of what helmet does, hand-rolled
// so the team can explain each one).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); // no MIME sniffing
  res.setHeader('X-Frame-Options', 'DENY');           // no clickjacking iframes
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

// The frontend is plain HTML/CSS/JS served by this same Express server,
// so cookies are first-party and no CORS configuration is needed.
// Static asset caching:
// - Media/fonts (WebP plates, icons, audio): long browser/CDN cache (1 day + SWR)
// - HTML, CSS, JS (unhashed filenames): ETag revalidation (`no-cache`) in prod so
//   every deploy takes effect immediately without serving stale styles/scripts,
//   and `no-store` in local dev for instant testing.
app.use(express.static(path.join(__dirname, '../../client'), {
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?|mp3|wav)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    } else if (!env.isProduction) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, no-cache');
    }
  },
}));

app.use('/api', apiRouter);



app.use(notFound);
app.use(errorHandler);
