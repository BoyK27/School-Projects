/**
 * Return consistent JSON 404 responses for unknown routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Central Express error handler returning uniform JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload."
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid identifier format."
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join("; ") || "Validation failed."
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with that unique value already exists."
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode >= 500 ? "Internal server error" : err.message;
  if (statusCode >= 500) {
    console.error("Unhandled server error:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
}
