const { Pool } = require('pg');

/**
 * Creates the PostgreSQL connection pool. The pool opens connections only when a query
 * needs them.
 * @param {string} connectionString Database URL, for example postgres://user:pass@host/db.
 * @returns {Pool} Connection pool.
 */
const createPool = (connectionString) => new Pool({ connectionString, max: 10 });

/**
 * Returns DATABASE_URL or fails with a clear message, for the database commands.
 * @param {object} [env] Environment variables.
 * @returns {string} Database URL.
 * @throws {Error} When DATABASE_URL is missing.
 */
const requireDatabaseUrl = (env = process.env) => {
  if (!env.DATABASE_URL) {
    throw new Error('Falta la variable de entorno DATABASE_URL');
  }
  return env.DATABASE_URL;
};

/**
 * Runs some work inside a transaction: COMMIT when it ends and ROLLBACK when it fails.
 * @param {Pool} pool Connection pool.
 * @param {Function} work Async function that receives the client of the transaction.
 * @returns {Promise<*>} Result of the work.
 */
const inTransaction = async (pool, work) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Runs async steps one after another, in order.
 * @param {Array} items Items to process.
 * @param {Function} step Async function called with each item.
 * @returns {Promise<void>} Resolves when every step ends.
 */
const runInOrder = (items, step) =>
  items.reduce((previous, item) => previous.then(() => step(item)), Promise.resolve());

module.exports = { createPool, requireDatabaseUrl, inTransaction, runInOrder };
