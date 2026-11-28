import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import connectDB from './config/database.js';
import { errorHandler } from './middlewares/errorHandler.js';

// Routes
import authRoutes       from './routes/authRoutes.js';
import leadRoutes       from './routes/leadRoutes.js';
import customerRoutes   from './routes/customerRoutes.js';
import dealRoutes       from './routes/dealRoutes.js';
import aiRoutes         from './routes/aiRoutes.js';
import analyticsRoutes  from './routes/analyticsRoutes.js';
import activityRoutes   from './routes/activityRoutes.js';
import settingsRoutes   from './routes/settingsRoutes.js';
import auditRoutes      from './routes/auditRoutes.js';
import contactRoutes    from './routes/contactRoutes.js';


import dns from 'node:dns';

// Configure DNS servers for MongoDB SRV resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Connect DB ───────────────────────────────────────────────────────
connectDB();

// ── Security middleware ──────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean));

// In dev, Vite auto-increments ports (5173 -> 5174 -> ...) if one is taken,
// and localhost vs 127.0.0.1 are different origins to the browser even
// though they're the same machine. Both are common causes of "Not allowed
// by CORS" locally. Be permissive about local origins in dev; stay strict
// in production (only allowedOrigins above).
const isLocalDevOrigin = (origin) =>
  process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin(origin)) return cb(null, true);
    console.warn(`[CORS] Blocked origin "${origin}". Allowed: ${[...allowedOrigins].join(', ')}${process.env.NODE_ENV !== 'production' ? ' (+ any localhost/127.0.0.1 port in dev)' : ''}. Set FRONTEND_URL in .env if this is a legitimate origin.`);
    const err = new Error(`Not allowed by CORS: origin "${origin}" is not in the allowed list.`);
    err.statusCode = 403;
    cb(err);
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

// ── Rate limiting ────────────────────────────────────────────────────
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { status: 'error', message: 'Too many requests. Try again later.' } }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

// ── Body parsing ─────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Input sanitization ──────────────────────────────────────────────
// Strip $ and . from keys to prevent NoSQL injection
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const sanitize = (obj) => {
      if (typeof obj !== 'object' || obj === null) return obj;
      for (const key of Object.keys(obj)) {
        if (key.startsWith('$') || key.includes('.')) {
          delete obj[key];
        } else {
          obj[key] = sanitize(obj[key]);
        }
      }
      return obj;
    };
    req.body = sanitize(req.body);
  }
  next();
});

// ── Logging (dev only) ───────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan(':method :url :status :response-time ms'));
}

// ── Routes ───────────────────────────────────────────────────────────
app.use('/api/v1/auth',       authRoutes);
app.use('/api/v1/leads',      leadRoutes);
app.use('/api/v1/customers',  customerRoutes);
app.use('/api/v1/deals',      dealRoutes);
app.use('/api/v1/ai',         aiRoutes);
app.use('/api/v1/analytics',  analyticsRoutes);
app.use('/api/v1/activities', activityRoutes);
app.use('/api/v1/settings',   settingsRoutes);
app.use('/api/v1/audit',      auditRoutes);
app.use('/api/v1/contact',    contactRoutes);

// ── Health check ─────────────────────────────────────────────────────
app.get('/api/v1/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── 404 handler ──────────────────────────────────────────────────────
app.use('*', (req, res) => res.status(404).json({ status: 'error', message: `Route ${req.originalUrl} not found` }));

// ── Error handler ────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 SalesVerse Server running on port ${PORT}`);
  console.log(`📡 API Base: http://localhost:${PORT}/api/v1\n`);
});

export default app;
