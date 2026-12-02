const request = require('supertest');
const createApp = require('../src/create-app');
const { createStore } = require('../src/repositories/memory-store');
const { createPgStore } = require('../src/repositories/pg-store');
const { createPool } = require('../src/db/pool');
const { migrate } = require('../src/db/migrate');
const { seedDatabase } = require('../src/db/seed-database');
const { createSeed, nextServiceDay, DEMO_PASSWORD } = require('../src/data/seed');
const { toDateString } = require('../src/utils/time');

const EMAILS = {
  student: 'ana.lopez@potros.itson.edu.mx',
  teacher: 'jorge.valdez@itson.edu.mx',
  manager: 'luis.ramos@itson.edu.mx',
  admin: 'maria.soto@itson.edu.mx',
};

/** Today's local date as "YYYY-MM-DD". */
const today = () => toDateString(new Date());

/**
 * true when the tests have their own PostgreSQL database (TEST_DATABASE_URL), as in the CI.
 * It is a separate variable so npm test never erases the data of DATABASE_URL.
 */
const usePostgres = () => Boolean(process.env.TEST_DATABASE_URL);

let pool = null;
let migrated = null;

/** Pool of the test database, migrated once per test file. */
const testPool = async () => {
  pool = pool || createPool(process.env.TEST_DATABASE_URL);
  migrated = migrated || migrate(pool);
  await migrated;
  return pool;
};

/** Closes the pool of the test database; tests/setup.js calls it after each file. */
const closeTestPool = async () => {
  if (pool) {
    await pool.end();
  }
  pool = null;
  migrated = null;
};

/** Memory store with the seed data of a reference date, for the unit tests. */
const buildMemoryStore = (reference = today()) => createStore(createSeed(reference));

/** PostgreSQL store with the seed data of a reference date loaded again from scratch. */
const buildPgStore = async (reference = today()) => {
  const db = await testPool();
  await seedDatabase(db, createSeed(reference), { reset: true });
  return createPgStore(db);
};

/** Store for the integration tests: PostgreSQL with TEST_DATABASE_URL, memory otherwise. */
const buildStore = (reference = today()) =>
  usePostgres() ? buildPgStore(reference) : Promise.resolve(buildMemoryStore(reference));

/** Creates an application with its own data store. */
const buildApp = async (store) => createApp({ store: store || (await buildStore()) });

/** Authorization header for a token. */
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

/** Logs in with a demo account and returns its token. */
const loginAs = async (app, email) => {
  const credentials = { email, password: DEMO_PASSWORD };
  const response = await request(app).post('/api/v1/auth/login').send(credentials);
  return response.body.data.token;
};

/** Returns the error thrown by an action, or null when it does not throw. */
const errorOf = (action) => {
  try {
    action();
  } catch (error) {
    return error;
  }
  return null;
};

/** Returns the error of a rejected promise, or null when it resolves. */
const rejectionOf = async (action) => {
  try {
    await action();
  } catch (error) {
    return error;
  }
  return null;
};

module.exports = {
  EMAILS,
  DEMO_PASSWORD,
  today,
  usePostgres,
  testPool,
  closeTestPool,
  buildMemoryStore,
  buildPgStore,
  buildStore,
  buildApp,
  bearer,
  loginAs,
  errorOf,
  rejectionOf,
  createSeed,
  createStore,
  nextServiceDay,
};
