import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { connectDatabase, isDatabaseConnected } from './config/db.js';
import authRoutes from './routes/auth.js';
import mediaRoutes from './routes/media.js';
import watchlistRoutes from './routes/watchlist.js';
import historyRoutes from './routes/history.js';
import playbackRoutes from './routes/playback.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    databaseConnected: isDatabaseConnected(),
    tmdbConfigured: Boolean(config.apis.tmdbReadAccessToken || config.apis.tmdbApiKey),
    watchmodeConfigured: Boolean(config.apis.watchmodeApiKey),
    youtubeConfigured: Boolean(config.apis.youtubeApiKey),
    openSubtitlesConfigured: Boolean(config.apis.openSubtitlesApiKey),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/playback', playbackRoutes);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({
    error: message,
    code: err.code || 'SERVER_ERROR',
  });
});

async function start() {
  app.listen(config.port, () => {
    console.log(`CineVerse server listening on http://localhost:${config.port}`);
  });
  await connectDatabase();
}

start();
