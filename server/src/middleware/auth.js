import { config } from '../config.js';
import { User } from '../models/User.js';
import { verifyAuthToken } from '../utils/tokens.js';

export async function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.[config.cookieName];

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    }
    next(err);
  }
}
