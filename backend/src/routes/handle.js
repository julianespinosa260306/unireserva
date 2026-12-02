/**
 * Wraps a route action: sends its result as { data, error: null } with the given
 * status and passes thrown or rejected errors to the error middleware. The action can
 * return a value or a promise.
 * @param {number} status HTTP status for a successful response.
 * @param {Function} action Function that receives the request and returns the data or a promise.
 * @returns {Function} Express handler.
 */
const handle = (status, action) => {
  const handler = async (req, res, next) => {
    try {
      const data = await action(req);
      res.status(status).json({ data, error: null });
    } catch (error) {
      next(error);
    }
  };
  return handler;
};

module.exports = handle;
