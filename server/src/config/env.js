import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cineverse',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || '',
    refreshSecret: process.env.JWT_REFRESH_SECRET || '',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  apis: {
    tmdbApiKey: process.env.TMDB_API_KEY || '',
    tmdbReadAccessToken: process.env.TMDB_READ_ACCESS_TOKEN || '',
    watchmodeApiKey: process.env.WATCHMODE_API_KEY || '',
    youtubeApiKey: process.env.YOUTUBE_API_KEY || '',
    openSubtitlesApiKey: process.env.OPENSUBTITLES_API_KEY || '',
    openSubtitlesUserAgent: process.env.OPENSUBTITLES_USER_AGENT || 'CineVerse v1.0.0',
  },
};
