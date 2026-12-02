const fs = require('fs');
const path = require('path');
const express = require('express');
const authRoutes = require('./routes/auth-routes');
const spaceRoutes = require('./routes/space-routes');
const errorHandler = require('./middleware/error-handler');
const { createStore } = require('./repositories/memory-store');
const { createSeed } = require('./data/seed');
const { toDateString } = require('./utils/time');

const FRONTEND_DIST = path.join(__dirname, '..', '..', 'frontend', 'dist');

/**
 * Builds the Express application with its routes and its data store.
 * @param {{ store?: object }} [options] Store to use; by default, seed data in memory.
 * @returns {object} Express application.
 */
const createApp = (options = {}) => {
  const store = options.store || createStore(createSeed(toDateString(new Date())));
  const app = express();

  app.use(express.json());
  app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ data: { status: 'ok' }, error: null });
  });
  app.use('/api/v1/auth', authRoutes(store));
  app.use('/api/v1/spaces', spaceRoutes(store));
  app.use('/api', (req, res) => {
    res.status(404).json({ data: null, error: { message: 'Ruta no encontrada' } });
  });
  if (fs.existsSync(FRONTEND_DIST)) {
    app.use(express.static(FRONTEND_DIST));
  }
  app.use(errorHandler);
  return app;
};

module.exports = createApp;
