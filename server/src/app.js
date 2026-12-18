// Express application setup: middleware chain, routes, error handling.
// Kept separate from server.js so the app can be imported in tests
// without starting a real HTTP listener.
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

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
// Static assets carry smart Cache-Control headers so browsers and any upstream
// CDN reuse CSS/JS/media instantly while HTML always revalidates on deploy.
app.use(express.static(path.join(__dirname, '../../client'), {
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(css|js|png|jpg|jpeg|webp|svg|ico|woff2?|mp3|wav)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    }
  },
}));

app.use('/api', apiRouter);



app.use(notFound);
app.use(errorHandler);
