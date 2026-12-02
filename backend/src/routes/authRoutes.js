const { Router: createRouter } = require('express');
const handle = require('./handle');
const { login } = require('../services/authService');

/**
 * Authentication routes (HU-01), mounted at /api/v1/auth.
 * @param {object} store Data store.
 * @returns {object} Express router.
 */
const authRoutes = (store) => {
  const router = createRouter();
  router.post('/login', handle(200, (req) => login(store, req.body || {})));
  return router;
};

module.exports = authRoutes;
