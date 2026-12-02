const { createPool, requireDatabaseUrl, inTransaction, runInOrder } = require('./pool');
const { createSeed } = require('../data/seed');
const { toDateString } = require('../utils/time');

/** Tables in the order their foreign keys need. */
const TABLES = ['users', 'spaces', 'reservations', 'blocks'];

const COLUMNS = {
  users: ['id', 'name', 'email', 'role', 'password_hash'],
  spaces: ['id', 'name', 'type', 'capacity', 'equipment', 'status'],
  reservations: ['id', 'space_id', 'user_id', 'date', 'start_time', 'end_time', 'status'],
  blocks: ['id', 'space_id', 'date', 'start_time', 'end_time', 'reason'],
};

const VALUES = {
  users: (user) => [user.id, user.name, user.email, user.role, user.passwordHash],
  spaces: (space) => [
    space.id,
    space.name,
    space.type,
    space.capacity,
    space.equipment,
    space.status,
  ],
  reservations: (item) => [
    item.id,
    item.spaceId,
    item.userId,
    item.date,
    item.start,
    item.end,
    item.status,
  ],
  blocks: (item) => [item.id, item.spaceId, item.date, item.start, item.end, item.reason],
};

const placeholders = (rowIndex, width) =>
  Array.from({ length: width }, (unused, column) => `$${rowIndex * width + column + 1}`).join(', ');

const insertRows = (client, table, items) => {
  if (items.length === 0) {
    return Promise.resolve();
  }
  const columns = COLUMNS[table];
  const rows = items.map((item, index) => `(${placeholders(index, columns.length)})`);
  const text = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${rows.join(', ')}`;
  return client.query(text, items.flatMap(VALUES[table]));
};

/** Moves the id sequence after the highest id, so new rows do not reuse seed ids. */
const syncSequence = (client, table) =>
  client.query(
    `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM ${table}`,
  );

const hasData = async (client) => {
  const { rows } = await client.query('SELECT EXISTS (SELECT 1 FROM users) AS "found"');
  return rows[0].found;
};

/**
 * Loads the seed data (users, spaces, reservations and blocks) in one transaction.
 * Without reset it does nothing when the database already has users, so a deploy does
 * not erase real data.
 * @param {object} pool Connection pool.
 * @param {object} seed Data from createSeed().
 * @param {{ reset?: boolean }} [options] reset: empty the tables before loading.
 * @returns {Promise<boolean>} true when the data was loaded.
 */
const seedDatabase = (pool, seed, options = {}) =>
  inTransaction(pool, async (client) => {
    if (options.reset) {
      await client.query(`TRUNCATE ${[...TABLES].reverse().join(', ')} RESTART IDENTITY`);
    } else if (await hasData(client)) {
      return false;
    }
    await runInOrder(TABLES, (table) => insertRows(client, table, seed[table]));
    await runInOrder(TABLES, (table) => syncSequence(client, table));
    return true;
  });

/** Command line entry point: npm run db:seed [-- --reset]. */
const main = async () => {
  const pool = createPool(requireDatabaseUrl());
  try {
    const reset = process.argv.includes('--reset');
    const loaded = await seedDatabase(pool, createSeed(toDateString(new Date())), { reset });
    const message = loaded ? 'Datos semilla cargados' : 'La base ya tenía datos; usa --reset';
    // eslint-disable-next-line no-console
    console.log(message);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  main().catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { seedDatabase };
