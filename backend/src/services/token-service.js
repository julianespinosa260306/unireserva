const crypto = require('crypto');
const config = require('../config');
const AppError = require('../utils/app-error');

const HEADER = { alg: 'HS256', typ: 'JWT' };
const INVALID = 'Tu sesión no es válida; inicia sesión de nuevo';
const EXPIRED = 'Tu sesión expiró; inicia sesión de nuevo';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

const signatureOf = (content) => {
  const hmac = crypto.createHmac('sha256', config.tokenSecret);
  return hmac.update(content).digest('base64url');
};

const nowInSeconds = () => Math.floor(Date.now() / 1000);

/**
 * Creates a signed JWT (HS256) for an authenticated user.
 * @param {{ id: number, role: string, name: string }} user Authenticated user.
 * @param {number} [now] Current time in seconds; injectable for tests.
 * @returns {string} Signed token.
 */
const createToken = (user, now = nowInSeconds()) => {
  const exp = now + config.tokenTtlSeconds;
  const payload = { sub: user.id, role: user.role, name: user.name, exp };
  const content = `${encode(HEADER)}.${encode(payload)}`;
  return `${content}.${signatureOf(content)}`;
};

/**
 * Verifies a token and returns its payload.
 * @param {string} token Token received in the Authorization header.
 * @param {number} [now] Current time in seconds; injectable for tests.
 * @returns {{ sub: number, role: string, name: string, exp: number }} Token payload.
 * @throws {AppError} 401 when the token is invalid or expired.
 */
const verifyToken = (token, now = nowInSeconds()) => {
  const [header, body, signature] = String(token).split('.');
  const expected = Buffer.from(signatureOf(`${header}.${body}`));
  const received = Buffer.from(String(signature));
  if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
    throw new AppError(401, INVALID);
  }
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.exp <= now) {
    throw new AppError(401, EXPIRED);
  }
  return payload;
};

module.exports = { createToken, verifyToken };
