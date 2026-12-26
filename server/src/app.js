import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());

const rawOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  env.clientOrigin,
  process.env.CLIENT_URL,
  process.env.CLIENT_ORIGIN,
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : []),
  ...(process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : [])
].filter(Boolean);

const allowedOrigins = Array.from(new Set(rawOrigins.map(o => o.trim())));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isAllowed = allowedOrigins.includes(origin) || allowedOrigins.some(ao => origin.endsWith('.vercel.app'));
      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', apiLimiter);

app.use('/api/health', healthRoutes);
app.use('/api/weather', weatherRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;


