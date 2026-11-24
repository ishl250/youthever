import path from 'node:path';
import express, { type Express } from 'express';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createServer as createViteServer } from 'vite';
import { errorHandler } from './http';
import publicRoutes from './routes/public';
import memberRoutes from './routes/member';
import adminRoutes from './routes/admin';

function buildRateLimiters() {
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 900,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down and try again shortly.' },
  });

  const formLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many submissions from this address. Please try again later.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again later.' },
  });

  return { apiLimiter, formLimiter, authLimiter };
}

export async function createApp(): Promise<Express> {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const { apiLimiter, formLimiter, authLimiter } = buildRateLimiters();

  const allowedOrigins = new Set(
    [
      'https://youthever.vercel.app',
      'https://youthevertaskforce.onrender.com',
      process.env.APP_URL?.trim(),
      ...(process.env.ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()) || []),
    ].filter((origin): origin is string => Boolean(origin)).map((origin) => origin.replace(/\/$/, ''))
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin?.replace(/\/$/, '');
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-csrf-token');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.status(origin && allowedOrigins.has(origin) ? 204 : 403).end();
      return;
    }
    next();
  });

  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());

  app.use('/api', apiLimiter);
  app.use(['/api/contact', '/api/membership/apply', '/api/attendance'], formLimiter);
  app.use(
    ['/api/auth', '/api/member/login', '/api/member/register'],
    authLimiter
  );

  app.use(publicRoutes);
  app.use(memberRoutes);
  app.use(adminRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        index: false,
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
