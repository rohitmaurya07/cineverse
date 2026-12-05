import { isDatabaseConnected } from '../config/db.js';

export function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'Database unavailable. Ensure MongoDB is running and MONGODB_URI is configured.',
    });
  }
  return next();
}
