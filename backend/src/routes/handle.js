/**
 * Wraps a route action: sends its result as { data, error: null } with the given
 * status and passes thrown errors to the error middleware.
 * @param {number} status HTTP status for a successful response.
 * @param {Function} action Function that receives the request and returns the data.
 * @returns {Function} Express handler.
 */
const handle = (status, action) => {
  const handler = (req, res, next) => {
    try {
      res.status(status).json({ data: action(req), error: null });
    } catch (error) {
      next(error);
    }
  };
  return handler;
};

module.exports = handle;
