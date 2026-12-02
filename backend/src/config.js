const toList = (value) => {
  const items = String(value).split(',');
  return items.map((item) => item.trim().toLowerCase()).filter(Boolean);
};

const DEFAULT_DOMAINS = 'potros.itson.edu.mx,itson.edu.mx';
const TEST_SECRET = 'unireserva-test-secret';

/**
 * Returns the secret that signs the session tokens. Outside the tests it must come from
 * the JWT_SECRET environment variable, so a real server never starts with a known secret.
 * @param {object} env Environment variables.
 * @returns {string} Token secret.
 * @throws {Error} When JWT_SECRET is missing outside the tests.
 */
const tokenSecretFrom = (env) => {
  if (env.JWT_SECRET) {
    return env.JWT_SECRET;
  }
  if (env.NODE_ENV === 'test') {
    return TEST_SECRET;
  }
  throw new Error('Falta la variable de entorno JWT_SECRET');
};

/**
 * Business rules and settings shared by the API.
 * Values can be overridden with environment variables (see .env.example).
 * @param {object} env Environment variables.
 * @returns {object} Configuration.
 */
const loadConfig = (env = process.env) => ({
  institutionalDomains: toList(env.INSTITUTIONAL_DOMAINS || DEFAULT_DOMAINS),
  serviceHours: { open: '07:00', close: '21:00' },
  serviceDays: [1, 2, 3, 4, 5],
  spaceTypes: ['Cubículo', 'Sala', 'Laboratorio'],
  maxCapacity: 200,
  tokenTtlSeconds: 8 * 60 * 60,
  tokenSecret: tokenSecretFrom(env),
  bcryptRounds: Number(env.BCRYPT_ROUNDS) || 10,
  databaseUrl: env.DATABASE_URL || null,
});

module.exports = { ...loadConfig(), loadConfig };
