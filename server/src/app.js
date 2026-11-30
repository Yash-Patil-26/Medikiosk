import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

import authRoutes from './routes/auth.js';
import patientRoutes from './routes/patients.js';
import sessionRoutes from './routes/sessions.js';
import consentRoutes from './routes/consents.js';
import dialogueRoutes from './routes/dialogue.js';
import documentRoutes from './routes/documents.js';
import encounterRoutes from './routes/encounters.js';
import hisRoutes from './routes/his.js';
import adminRoutes from './routes/admin.js';
import staffRoutes from './routes/staff.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// In production, trust the Render proxy so secure cookies work
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet({
  contentSecurityPolicy: false   // Allow inline scripts from Vite build
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN || (process.env.NODE_ENV === 'production' ? true : 'http://localhost:5173'),
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 });
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/consents', consentRoutes);
app.use('/api/dialogue', dialogueRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/encounters', encounterRoutes);
app.use('/api/his', hisRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/staff', staffRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', mode: 'production' }));

// --- Serve React client in production ---
const clientDistPath = join(__dirname, '..', '..', 'client', 'dist');
if (process.env.NODE_ENV === 'production' && existsSync(clientDistPath)) {
  // Serve static assets (JS, CSS, images, audio, etc.)
  app.use(express.static(clientDistPath));

  // SPA fallback: any non-API route returns index.html
  app.get('*', (req, res, next) => {
    // Don't interfere with API routes
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(join(clientDistPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

export default app;
