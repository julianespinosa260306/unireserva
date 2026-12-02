const { createPgStore } = require('../../src/repositories/pg-store');
const { createPool } = require('../../src/db/pool');
const { migrate } = require('../../src/db/migrate');
const { seedDatabase } = require('../../src/db/seed-database');
const { buildPgStore, testPool, createSeed, usePostgres } = require('../helpers');

const REFERENCE = '2026-12-02';

// These tests need TEST_DATABASE_URL; the CI runs them with a postgres:16 service.
const describeWithDatabase = usePostgres() ? describe : describe.skip;

describeWithDatabase('PostgreSQL migrations and seed (S2-02)', () => {
  it('applies each migration once and records it in schema_migrations', async () => {
    const db = await testPool();
    const { rows } = await db.query('SELECT name FROM schema_migrations ORDER BY name');

    expect(rows.map((row) => row.name)).toContain('001-create-tables.sql');
    expect(await migrate(db)).toEqual([]);
  });

  it('does not load the seed again when there are users, unless reset is used', async () => {
    const db = await testPool();
    await buildPgStore(REFERENCE);

    expect(await seedDatabase(db, createSeed(REFERENCE))).toBe(false);
    expect(await seedDatabase(db, createSeed(REFERENCE), { reset: true })).toBe(true);
  });

  it('keeps the data after a restart (a new pool sees the saved space)', async () => {
    const store = await buildPgStore(REFERENCE);
    await store.insertSpace({ name: 'Sala S-9', type: 'Sala', capacity: 6, equipment: [] });

    const restarted = createPool(process.env.TEST_DATABASE_URL);
    try {
      expect(await createPgStore(restarted).findSpaceById(11)).toMatchObject({ name: 'Sala S-9' });
    } finally {
      await restarted.end();
    }
  });
});

describeWithDatabase('PostgreSQL table rules (S2-02)', () => {
  it('CA-06.2 answers 409 when the unique index finds a repeated name', async () => {
    const store = await buildPgStore(REFERENCE);
    const repeated = { name: 'cubículo c-101', type: 'Cubículo', capacity: 4, equipment: [] };

    await expect(store.insertSpace(repeated)).rejects.toMatchObject({ status: 409 });
    await expect(store.updateSpace(2, { name: 'CUBíCULO C-101' })).rejects.toMatchObject({
      status: 409,
    });
  });

  it('rejects data that breaks the table rules, such as a capacity of 0', async () => {
    const store = await buildPgStore(REFERENCE);
    const invalid = { name: 'Sala S-10', type: 'Sala', capacity: 0, equipment: [] };

    await expect(store.insertSpace(invalid)).rejects.toMatchObject({ code: '23514' });
  });
});
