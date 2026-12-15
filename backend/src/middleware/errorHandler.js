const logger = require('../utils/logger');

// Express recognises error middleware by its 4 arguments, keep `next`
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;
  const log = req.log || logger;

  if (isServerError) {
    log.error({ err }, 'Unhandled exception');
  } else {
    log.warn({ statusCode, message: err.message }, 'Request failed');
  }

  res.status(statusCode).json({
    status: 'error',
    message:
      isServerError && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message,
  });
};