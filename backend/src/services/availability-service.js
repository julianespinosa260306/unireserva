const config = require('../config');
const AppError = require('../utils/app-error');
const { toMinutes, isValidDate, toDateString, weekdayOf, overlaps } = require('../utils/time');

const MESSAGES = {
  date: 'Seleccione una fecha vigente',
  outOfService: 'El horario seleccionado está fuera del horario de servicio',
  range: 'La hora de fin debe ser posterior a la hora de inicio',
  empty: 'No hay espacios disponibles en este horario',
};

const toRange = (start, end) => {
  const range = { start: toMinutes(start), end: toMinutes(end) };
  if (range.start === null || range.end === null || range.start >= range.end) {
    throw new AppError(400, MESSAGES.range, { fields: ['start', 'end'] });
  }
  return range;
};

/**
 * Validates the search filters (CA-02.3 and CA-02.4).
 * @param {{ date: string, start: string, end: string }} filters Search filters.
 * @param {Date} now Current date and time.
 * @returns {{ start: number, end: number }} Requested range in minutes.
 * @throws {AppError} 400 for a past date, an invalid range or a time outside service hours.
 */
const validateFilters = ({ date, start, end }, now) => {
  if (!isValidDate(date) || date < toDateString(now)) {
    throw new AppError(400, MESSAGES.date, { fields: ['date'] });
  }
  const range = toRange(start, end);
  const open = toMinutes(config.serviceHours.open);
  const close = toMinutes(config.serviceHours.close);
  const isServiceDay = config.serviceDays.includes(weekdayOf(date));
  if (!isServiceDay || range.start < open || range.end > close) {
    throw new AppError(400, MESSAGES.outOfService, { fields: ['start', 'end'] });
  }
  return range;
};

/**
 * True when a reservation or block takes part of the range. Cancelled reservations do
 * not occupy the space.
 * @param {{ start: string, end: string, status?: string }} item Reservation or block.
 * @param {{ start: number, end: number }} range Range in minutes.
 * @returns {boolean} Whether the item occupies the range.
 */
const isBusy = (item, range) => {
  const itemRange = { start: toMinutes(item.start), end: toMinutes(item.end) };
  return item.status !== 'cancelada' && overlaps(range, itemRange);
};

const matchesFilters = (space, filters, busyIds) => {
  if (space.status !== 'activo' || busyIds.includes(space.id)) {
    return false;
  }
  if (filters.type && space.type !== filters.type) {
    return false;
  }
  return space.capacity >= (Number(filters.capacity) || 0);
};

/**
 * Returns only the spaces without reservations or blocks in the range (CA-02.1).
 * An empty list means that every space is busy (CA-02.2).
 * @param {object} store Data store.
 * @param {object} filters date, start, end and, optionally, type and capacity.
 * @param {Date} [now] Current date and time; injectable for tests.
 * @returns {Promise<object[]>} Available spaces sorted by name.
 */
const findAvailable = async (store, filters, now = new Date()) => {
  const range = validateFilters(filters, now);
  const [reservations, blocks, spaces] = await Promise.all([
    store.listReservations(filters.date),
    store.listBlocks(filters.date),
    store.listSpaces(),
  ]);
  const occupied = [...reservations, ...blocks];
  const busyIds = occupied.filter((item) => isBusy(item, range)).map((item) => item.spaceId);
  const available = spaces.filter((space) => matchesFilters(space, filters, busyIds));
  return available.sort((a, b) => a.name.localeCompare(b.name, 'es'));
};

module.exports = { findAvailable, validateFilters, isBusy, MESSAGES };
