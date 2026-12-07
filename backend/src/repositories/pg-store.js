const AppError = require('../utils/app-error');
const { inTransaction } = require('../db/pool');

/** PostgreSQL error code for a repeated value in a unique index. */
const UNIQUE_VIOLATION = '23505';
const DUPLICATE_NAME = 'Ya existe un espacio con ese nombre';

const USER_COLUMNS = 'id, name, email, role, password_hash AS "passwordHash"';
const SPACE_COLUMNS = 'id, name, type, capacity, equipment, status';
const SLOT_COLUMNS = `id, space_id AS "spaceId", to_char(date, 'YYYY-MM-DD') AS date,
  to_char(start_time, 'HH24:MI') AS start, to_char(end_time, 'HH24:MI') AS "end"`;

const rowsOf = async (db, text, values) => (await db.query(text, values)).rows;

const firstRow = async (db, text, values) => (await rowsOf(db, text, values))[0] || null;

/** Saves a space and turns a repeated name into the 409 of CA-06.2. */
const saveSpace = async (db, text, values) => {
  try {
    return await firstRow(db, text, values);
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw new AppError(409, DUPLICATE_NAME, { fields: ['name'] });
    }
    throw error;
  }
};

const findSpaceById = (db, id) => {
  if (!Number.isInteger(id)) {
    return Promise.resolve(null);
  }
  return firstRow(db, `SELECT ${SPACE_COLUMNS} FROM spaces WHERE id = $1`, [id]);
};

const insertSpace = (db, space) =>
  saveSpace(
    db,
    `INSERT INTO spaces (name, type, capacity, equipment, status)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${SPACE_COLUMNS}`,
    [space.name, space.type, space.capacity, space.equipment || [], space.status || 'activo'],
  );

const updateSpace = (db, id, changes) =>
  saveSpace(
    db,
    `UPDATE spaces SET name = COALESCE($2, name), type = COALESCE($3, type),
       capacity = COALESCE($4, capacity), equipment = COALESCE($5, equipment),
       status = COALESCE($6, status)
     WHERE id = $1 RETURNING ${SPACE_COLUMNS}`,
    [id, changes.name, changes.type, changes.capacity, changes.equipment, changes.status],
  );

const listReservations = (db, date) =>
  rowsOf(
    db,
    `SELECT ${SLOT_COLUMNS}, user_id AS "userId", status
     FROM reservations WHERE date = $1 ORDER BY id`,
    [date],
  );

const RESERVATION_COLUMNS = `${SLOT_COLUMNS}, user_id AS "userId", status`;

const listReservationsByUser = (db, userId) =>
  rowsOf(
    db,
    `SELECT ${RESERVATION_COLUMNS} FROM reservations WHERE user_id = $1 ORDER BY date, start_time`,
    [userId],
  );

const insertReservation = (db, item) =>
  firstRow(
    db,
    `INSERT INTO reservations (space_id, user_id, date, start_time, end_time, status)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${RESERVATION_COLUMNS}`,
    [item.spaceId, item.userId, item.date, item.start, item.end, item.status],
  );

/**
 * Locks the user and the space rows until the transaction ends, so two reservations of
 * the same space or the same user run one after another (CA-03.2 and CA-03.3). Always in
 * the same order, user first, to avoid deadlocks.
 */
const lockForReservation = async (db, spaceId, userId) => {
  await db.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId]);
  await db.query('SELECT id FROM spaces WHERE id = $1 FOR UPDATE', [spaceId]);
};

const listBlocks = (db, date) =>
  rowsOf(db, `SELECT ${SLOT_COLUMNS}, reason FROM blocks WHERE date = $1 ORDER BY id`, [date]);

/**
 * PostgreSQL data store (S2-02). It offers the same async operations as the memory store,
 * so the services work with either one.
 * @param {object} db Connection pool (or client) with a query(text, values) method.
 * @returns {object} Store operations; each one returns a promise.
 */
const createPgStore = (db) => ({
  findUserByEmail: (email) =>
    firstRow(db, `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`, [email]),
  listSpaces: () => rowsOf(db, `SELECT ${SPACE_COLUMNS} FROM spaces ORDER BY id`),
  findSpaceById: (id) => findSpaceById(db, id),
  insertSpace: (space) => insertSpace(db, space),
  updateSpace: (id, changes) => updateSpace(db, id, changes),
  listReservations: (date) => listReservations(db, date),
  listReservationsByUser: (userId) => listReservationsByUser(db, userId),
  insertReservation: (item) => insertReservation(db, item),
  listBlocks: (date) => listBlocks(db, date),
  // db is the pool here; inside the transaction the store works with one client.
  transaction: (work) => inTransaction(db, (client) => work(createPgStore(client))),
  lockForReservation: (spaceId, userId) => lockForReservation(db, spaceId, userId),
});

module.exports = { createPgStore };
