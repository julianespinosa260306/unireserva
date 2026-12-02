const createApp = require('./create-app');

/** Application with seed data in memory, used by server.js. */
const app = createApp();

module.exports = app;
