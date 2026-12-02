const fs = require('fs');
const path = require('path');
const { createPool, requireDatabaseUrl, inTransaction, runInOrder } = require('./pool');

const MIGRATIONS_DIR = path.join(__dirname, '..', '..', 'db', 'migrations');

/** Lock id that keeps two processes from migrating the same database at once. */
const MIGRATION_LOCK = 20260234;

const CREATE_HISTORY = `CREATE TABLE IF NOT EXISTS schema_migrations (
  name VARCHAR(200) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const pendingFiles = async (client, dir) => {
  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.sql'))
    .sort();
  const { rows } = await client.query('SELECT name FROM schema_migrations');
  const applied = rows.map((row) => row.name);
  return files.filter((file) => !applied.includes(file));
};

/**
 * Applies, in name order and inside one transaction, the .sql files that are not in
 * schema_migrations yet. Running it again does nothing.
 * @param {object} pool Connection pool.
 * @param {string} [dir] Folder with the migration files.
 * @returns {Promise<string[]>} Names of the files applied now.
 */
const migrate = (pool, dir = MIGRATIONS_DIR) =>
  inTransaction(pool, async (client) => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [MIGRATION_LOCK]);
    await client.query(CREATE_HISTORY);
    const pending = await pendingFiles(client, dir);
    await runInOrder(pending, async (file) => {
      await client.query(fs.readFileSync(path.join(dir, file), 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    });
    return pending;
  });

/** Command line entry point: npm run db:migrate. */
const main = async () => {
  const pool = createPool(requireDatabaseUrl());
  try {
    const applied = await migrate(pool);
    const summary = applied.length > 0 ? applied.join(', ') : 'ninguna, ya estaba al día';
    // eslint-disable-next-line no-console
    console.log(`Migraciones aplicadas: ${summary}`);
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

module.exports = { migrate, MIGRATIONS_DIR };
