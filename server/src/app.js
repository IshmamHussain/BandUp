// Express application setup: middleware chain, routes, error handling.
// Kept separate from server.js so the app can be imported in tests
// without starting a real HTTP listener.
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { resolveSessionUser } from './middleware/auth.js';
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

// Server-side HTML auth guard for /pages/*.html:
// - Never caches protected or login HTML (`no-store`) so pressing Back after
//   logout never flashes a BFCached dashboard and pressing Back into login while
//   signed in triggers the logout prompt on the dashboard instead of showing a
//   stale login screen.
// - Unauthenticated requests to any workspace page redirect on the server (302)
//   before a single byte of HTML is sent (zero glimpse of dashboard).
app.get(/^\/pages\/.*\.html$/i, async (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  const pagePath = req.path.toLowerCase();

  if (pagePath === '/pages/register.html') {
    return next();
  }

  try {
    const user = await resolveSessionUser(req, res);

    if (pagePath === '/pages/login.html') {
      if (user && !req.query.verified && !req.query.error) {
        const dest = user.role === 'admin'
          ? '/pages/admin/dashboard.html'
          : '/pages/dashboard.html';
        return res.redirect(302, dest);
      }
      return next();
    }

    if (!user) {
      return res.redirect(302, '/pages/login.html');
    }

    if (pagePath.startsWith('/pages/admin/') && user.role !== 'admin') {
      return res.redirect(302, '/pages/dashboard.html');
    }

    return next();
  } catch (err) {
    return next(err);
  }
});

// The frontend is plain HTML/CSS/JS served by this same Express server,
// so cookies are first-party and no CORS configuration is needed.
// Static asset caching:
// - Media/fonts (WebP plates, icons, audio): long browser/CDN cache (1 day + SWR)
// - /pages/*.html: `no-store` (dev & prod) for airtight auth & Back/Forward behavior
// - Other HTML, CSS, JS: ETag revalidation (`no-cache`) in prod, `no-store` in dev.
app.use(express.static(path.join(__dirname, '../../client'), {
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    const normalized = filePath.replace(/\\/g, '/');
    if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?|mp3|wav)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    } else if (/\/pages\/.*\.html$/i.test(normalized)) {
      res.setHeader('Cache-Control', 'no-store');
    } else if (!env.isProduction) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, no-cache');
    }
  },
}));

// Authenticated & session-sensitive API endpoints must never be cached by the
// browser (prevents stale /api/auth/me or /api/dashboard responses on Back/Forward
// after logging out).
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use('/api', apiRouter);



app.use(notFound);
app.use(errorHandler);
