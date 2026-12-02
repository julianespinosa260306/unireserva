const crypto = require('crypto');

const KEY_LENGTH = 64;

/**
 * Hashes a password with scrypt and a random salt.
 * @param {string} password Plain-text password.
 * @returns {string} Value "salt:hash" in hexadecimal.
 */
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, KEY_LENGTH).toString('hex');
  return `${salt}:${hash}`;
};

/**
 * Compares a password with a stored "salt:hash" value in constant time.
 * @param {string} password Plain-text password.
 * @param {string} stored Value produced by hashPassword.
 * @returns {boolean} True when the password matches.
 */
const verifyPassword = (password, stored) => {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) {
    return false;
  }
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(String(password), salt, KEY_LENGTH);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

module.exports = { hashPassword, verifyPassword };
