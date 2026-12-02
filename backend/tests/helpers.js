const request = require('supertest');
const createApp = require('../src/create-app');
const { createStore } = require('../src/repositories/memory-store');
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

/** Creates a store with the seed data of a reference date. */
const buildStore = (reference = today()) => createStore(createSeed(reference));

/** Creates an application with its own data store. */
const buildApp = (store = buildStore()) => createApp({ store });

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
