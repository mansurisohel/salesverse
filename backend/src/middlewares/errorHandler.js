export const errorHandler = (err, req, res, next) => {
  let status  = err.statusCode || err.status || 500;
  let message = err.message || 'Something went wrong. Please try again.';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    status  = 400;
    message = Object.values(err.errors).map(e => e.message).join('. ');
  }
  // Mongoose duplicate key
  if (err.code === 11000) {
    status  = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  }
  // JWT errors
  if (err.name === 'JsonWebTokenError') { status = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError') { status = 401; message = 'Token expired. Please log in again.'; }
  // CastError (invalid ObjectId)
  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}: ${err.value}`; }

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${new Date().toISOString()}] ${status} ${req.method} ${req.originalUrl}:`, message);
  }

  res.status(status).json({ status: 'error', message, ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }) });
};
