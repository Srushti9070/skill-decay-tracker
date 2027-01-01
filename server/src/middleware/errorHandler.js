import { config } from '../config.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      error: `An account or record with that ${field} already exists.`,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier format.' });
  }

  if (err?.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors || {})[0]?.message;
    return res.status(400).json({ error: firstMsg || 'Validation failed.' });
  }

  const status = Number.isInteger(err?.status) ? err.status : 500;
  const message =
    status >= 500 && config.isProd
      ? 'Something went wrong on the server.'
      : err?.message || 'Internal server error.';

  if (status >= 500 && !config.isProd) {
    console.error('[Server Error]', err);
  }

  res.status(status).json({ error: message });
}
