const { Router: createRouter } = require('express');
const handle = require('./handle');
const { requireAuth, requireRole } = require('../middleware/auth');
const { listSpaces, createSpace, updateSpace } = require('../services/space-service');
const { findAvailable } = require('../services/availability-service');

/**
 * Catalog (HU-06) and availability (HU-02) routes, mounted at /api/v1/spaces.
 * @param {object} store Data store.
 * @returns {object} Express router.
 */
const spaceRoutes = (store) => {
  const router = createRouter();
  const onlyManager = requireRole('encargado');
  const create = (req) => createSpace(store, req.body || {});
  const update = (req) => updateSpace(store, Number(req.params.id), req.body || {});
  const list = () => listSpaces(store);
  const search = (req) => findAvailable(store, req.query);

  router.use(requireAuth);
  router.get('/', handle(200, list));
  router.get('/available', handle(200, search));
  router.post('/', onlyManager, handle(201, create));
  router.put('/:id', onlyManager, handle(200, update));
  return router;
};

module.exports = spaceRoutes;
