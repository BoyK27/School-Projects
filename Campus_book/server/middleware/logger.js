/**
 * Log incoming HTTP requests with timestamp, method, and URL.
 */
export function requestLogger(req, _res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}
