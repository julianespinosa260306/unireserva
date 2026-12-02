const bcrypt = require('bcrypt');
const config = require('../config');

const BCRYPT_PREFIX = /^\$2[aby]\$\d{2}\$/;

/**
 * Hashes a password with bcrypt. The work runs in the libuv thread pool, so the
 * server keeps answering other requests meanwhile (UR-44).
 * @param {string} password Plain-text password.
 * @returns {Promise<string>} bcrypt hash, salt included.
 */
const hashPassword = (password) => bcrypt.hash(String(password), config.bcryptRounds);

/**
 * Synchronous hash, only for seed data created once when the process starts.
 * @param {string} password Plain-text password.
 * @returns {string} bcrypt hash.
 */
const hashPasswordSync = (password) => bcrypt.hashSync(String(password), config.bcryptRounds);

/**
 * Compares a password with a stored bcrypt hash without blocking the event loop.
 * @param {string} password Plain-text password.
 * @param {string} stored Hash produced by hashPassword.
 * @returns {Promise<boolean>} True when the password matches.
 */
const verifyPassword = async (password, stored) => {
  if (!BCRYPT_PREFIX.test(String(stored))) {
    return false;
  }
  return bcrypt.compare(String(password), String(stored));
};

module.exports = { hashPassword, hashPasswordSync, verifyPassword };
