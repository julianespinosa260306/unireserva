const AppError = require('../utils/app-error');

const sendError = (res, status, error) => {
  res.status(status).json({ data: null, error });
};

/**
 * Sends errors with the team's API format: { data: null, error: { message } }.
 * @param {Error} err Error raised by a route or middleware.
 * @param {object} req Request.
 * @param {object} res Response.
 * @param {Function} next Next middleware (required by Express to detect error handlers).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    sendError(res, err.status, { message: err.message, ...err.details });
    return;
  }
  if (err.type === 'entity.parse.failed') {
    sendError(res, 400, { message: 'El formato de los datos no es válido' });
    return;
  }
  // eslint-disable-next-line no-console
  console.error(err);
  sendError(res, 500, { message: 'Ocurrió un error inesperado; intenta de nuevo' });
};

module.exports = errorHandler;
