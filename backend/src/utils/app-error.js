/**
 * Expected business error. The error middleware turns it into an HTTP response
 * with the team's API format: { data: null, error: { message, ...details } }.
 */
class AppError extends Error {
  /**
   * @param {number} status HTTP status code.
   * @param {string} message Message shown to the user.
   * @param {object} [details] Extra data, for example the invalid fields.
   */
  constructor(status, message, details = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

module.exports = AppError;
