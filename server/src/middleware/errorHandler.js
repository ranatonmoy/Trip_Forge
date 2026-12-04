export function notFound(_req, res) {
  res.status(404).json({ success: false, message: 'Route not found.', code: 'NOT_FOUND' });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const code = err.code || (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  if (status === 500 && process.env.NODE_ENV !== 'test') {
    console.error('[TripForge Error]', err);
  }
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Internal server error.' : err.message,
    code,
  });
}
