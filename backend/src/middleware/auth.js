const AppError = require('../utils/app-error');
const { verifyToken } = require('../services/token-service');

/**
 * Requires a valid Bearer token and stores its payload in req.user.
 * @param {object} req Request.
 * @param {object} res Response.
 * @param {Function} next Next middleware.
 */
const requireAuth = (req, res, next) => {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    next(new AppError(401, 'Inicia sesión para continuar'));
    return;
  }
  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Allows the request only for the given roles.
 * @param {...string} roles Allowed roles.
 * @returns {Function} Express middleware.
 */
const requireRole = (...roles) => {
  const middleware = (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'No tienes permiso para realizar esta acción'));
      return;
    }
    next();
  };
  return middleware;
};

module.exports = { requireAuth, requireRole };
