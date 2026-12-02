const config = require('../config');
const AppError = require('../utils/app-error');
const { verifyPassword } = require('./password-service');
const { createToken } = require('./token-service');

const MESSAGES = {
  missing: 'Ingresa tu correo y tu contraseña',
  domain: 'Use su correo institucional',
  credentials: 'Credenciales incorrectas',
};

/**
 * Checks that an email belongs to an institutional domain (CA-01.3).
 * @param {string} email Email typed by the user.
 * @returns {boolean} True when the domain is allowed.
 */
const isInstitutionalEmail = (email) => {
  const domain = String(email).split('@')[1] || '';
  return config.institutionalDomains.includes(domain.trim().toLowerCase());
};

/**
 * Authenticates a user with an institutional email and a password (HU-01).
 * @param {object} store Data store.
 * @param {{ email: string, password: string }} credentials Login form values.
 * @returns {Promise<{ token: string, user: object }>} Token and public user data.
 * @throws {AppError} 400 for missing data or a non-institutional email, 401 for wrong credentials.
 */
const login = async (store, { email, password }) => {
  if (!email || !password) {
    throw new AppError(400, MESSAGES.missing, { fields: ['email', 'password'] });
  }
  const normalized = String(email).trim().toLowerCase();
  if (!isInstitutionalEmail(normalized)) {
    throw new AppError(400, MESSAGES.domain, { fields: ['email'] });
  }
  const user = await store.findUserByEmail(normalized);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError(401, MESSAGES.credentials);
  }
  const { passwordHash, ...publicUser } = user;
  return { token: createToken(publicUser), user: publicUser };
};

module.exports = { login, isInstitutionalEmail, MESSAGES };
