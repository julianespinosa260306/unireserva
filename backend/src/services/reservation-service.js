const AppError = require('../utils/app-error');
const { toMinutes, toDateString } = require('../utils/time');
const { validateFilters, isBusy } = require('./availability-service');

const MESSAGES = {
  taken: 'El horario ya no está disponible',
  limit: 'Límite de 2 reservaciones activas alcanzado',
  duration: 'La duración máxima es de 2 horas',
  space: 'El espacio no existe',
  past: 'El horario seleccionado ya pasó',
};

const MAX_ACTIVE = 2;
const MAX_MINUTES = 120;
const STATUS = { confirmed: 'confirmada', cancelled: 'cancelada' };

const minutesOfDay = (now) => now.getHours() * 60 + now.getMinutes();

/** Folio shown to the user, for example R-0004. */
const folioOf = (id) => `R-${String(id).padStart(4, '0')}`;

/**
 * True when a reservation is confirmed and has not ended yet (it counts for CA-03.3).
 * @param {object} reservation Reservation with date, end and status.
 * @param {Date} now Current date and time.
 * @returns {boolean} Whether the reservation is active.
 */
const isActive = (reservation, now) => {
  if (reservation.status !== STATUS.confirmed) {
    return false;
  }
  const today = toDateString(now);
  if (reservation.date !== today) {
    return reservation.date > today;
  }
  return toMinutes(reservation.end) > minutesOfDay(now);
};

const present = (reservation, space) => ({
  id: reservation.id,
  folio: folioOf(reservation.id),
  spaceId: reservation.spaceId,
  spaceName: space ? space.name : '',
  spaceType: space ? space.type : '',
  date: reservation.date,
  start: reservation.start,
  end: reservation.end,
  status: reservation.status,
});

/** Validates date, service hours (CA-02.3, CA-02.4), duration (CA-03.4) and past times. */
const validateRequest = (input, now) => {
  const request = { date: input.date, start: input.start, end: input.end };
  const range = validateFilters(request, now);
  if (range.end - range.start > MAX_MINUTES) {
    throw new AppError(400, MESSAGES.duration, { fields: ['start', 'end'] });
  }
  if (request.date === toDateString(now) && range.start <= minutesOfDay(now)) {
    throw new AppError(400, MESSAGES.past, { fields: ['start'] });
  }
  return { ...request, range, spaceId: Number(input.spaceId) };
};

const assertBelowLimit = async (tx, userId, now) => {
  const mine = await tx.listReservationsByUser(userId);
  if (mine.filter((item) => isActive(item, now)).length >= MAX_ACTIVE) {
    throw new AppError(409, MESSAGES.limit);
  }
};

const assertFree = async (tx, request) => {
  const [reservations, blocks] = await Promise.all([
    tx.listReservations(request.date),
    tx.listBlocks(request.date),
  ]);
  const occupied = [...reservations, ...blocks].filter((item) => item.spaceId === request.spaceId);
  if (occupied.some((item) => isBusy(item, request.range))) {
    throw new AppError(409, MESSAGES.taken);
  }
};

/**
 * Reserves a space for the user (HU-03). The checks and the insert run in one
 * transaction that locks the user and the space, so two requests cannot take the same
 * time or go over the limit at once (CA-03.2 and CA-03.3).
 * @param {object} store Data store.
 * @param {{ id: number }} user Authenticated user.
 * @param {{ spaceId: number, date: string, start: string, end: string }} input Request.
 * @param {Date} [now] Current date and time; injectable for tests.
 * @returns {Promise<object>} Confirmed reservation with its folio (CA-03.1).
 * @throws {AppError} 400 for invalid times, 404 for an unknown space, 409 when the time is
 *   taken or the user already has 2 active reservations.
 */
const createReservation = async (store, user, input, now = new Date()) => {
  const request = validateRequest(input, now);
  return store.transaction(async (tx) => {
    await tx.lockForReservation(request.spaceId, user.id);
    const space = await tx.findSpaceById(request.spaceId);
    if (!space || space.status !== 'activo') {
      throw new AppError(404, MESSAGES.space);
    }
    await assertBelowLimit(tx, user.id, now);
    await assertFree(tx, request);
    const { date, start, end, spaceId } = request;
    const created = await tx.insertReservation({
      spaceId,
      userId: user.id,
      date,
      start,
      end,
      status: STATUS.confirmed,
    });
    return present(created, space);
  });
};

const byDateAndTime = (a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`);

/**
 * Reservations of the user for the Mis reservaciones screen: the active ones first.
 * @param {object} store Data store.
 * @param {{ id: number }} user Authenticated user.
 * @param {Date} [now] Current date and time; injectable for tests.
 * @returns {Promise<{ reservations: object[], active: number, maxActive: number }>} List.
 */
const listMyReservations = async (store, user, now = new Date()) => {
  const [mine, spaces] = await Promise.all([
    store.listReservationsByUser(user.id),
    store.listSpaces(),
  ]);
  const spaceById = new Map(spaces.map((space) => [space.id, space]));
  const reservations = mine
    .map((item) => ({ ...present(item, spaceById.get(item.spaceId)), active: isActive(item, now) }))
    .sort((a, b) => Number(b.active) - Number(a.active) || byDateAndTime(a, b));
  const active = reservations.filter((item) => item.active).length;
  return { reservations, active, maxActive: MAX_ACTIVE };
};

module.exports = { createReservation, listMyReservations, isActive, folioOf, MESSAGES, MAX_ACTIVE };
