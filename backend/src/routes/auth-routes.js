const { Router: createRouter } = require('express');
const handle = require('./handle');
const { login } = require('../services/auth-service');

/**
 * Authentication routes (HU-01), mounted at /api/v1/auth.
 * @param {object} store Data store.
 * @returns {object} Express router.
 */
const authRoutes = (store) => {
  const router = createRouter();
  const signIn = (req) => login(store, req.body || {});

  router.post('/login', handle(200, signIn));
  return router;
};

module.exports = authRoutes;
