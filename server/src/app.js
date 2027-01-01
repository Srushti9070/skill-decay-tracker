import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import analyticsRoutes from './routes/analytics.js';
import authRoutes from './routes/auth.js';
import challengeRoutes from './routes/challenges.js';
import reminderRoutes from './routes/reminders.js';
import skillRoutes from './routes/skills.js';

export function createApp() {
  const app = express();
  if (config.isProd) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'skill-decay-tracker-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/challenges', challengeRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/analytics', analyticsRoutes);

  // Serve built React frontend when deployed as a single Render/Node service
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDistDir = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(clientDistDir, 'index.html'));
      }
      next();
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
