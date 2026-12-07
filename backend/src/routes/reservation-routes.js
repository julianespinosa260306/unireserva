const { Router: createRouter } = require('express');
const handle = require('./handle');
const { requireAuth, requireRole } = require('../middleware/auth');
const { createReservation, listMyReservations } = require('../services/reservation-service');

/**
 * Reservation routes (HU-03), mounted at /api/v1/reservations.
 * @param {object} store Data store.
 * @returns {object} Express router.
 */
const reservationRoutes = (store) => {
  const router = createRouter();
  const canReserve = requireRole('estudiante', 'docente');
  const userOf = (req) => ({ id: req.user.sub, role: req.user.role });
  const mine = (req) => listMyReservations(store, userOf(req));
  const create = (req) => createReservation(store, userOf(req), req.body || {});

  router.use(requireAuth);
  router.get('/mine', handle(200, mine));
  router.post('/', canReserve, handle(201, create));
  return router;
};

module.exports = reservationRoutes;
