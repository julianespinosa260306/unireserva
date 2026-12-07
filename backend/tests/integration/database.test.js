const { createPgStore } = require('../../src/repositories/pg-store');
const { createPool } = require('../../src/db/pool');
const { migrate } = require('../../src/db/migrate');
const { seedDatabase } = require('../../src/db/seed-database');
const { createReservation } = require('../../src/services/reservation-service');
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

describeWithDatabase('PostgreSQL reservations (HU-03)', () => {
  it('CA-03.2 lets only one of two simultaneous requests take the same time', async () => {
    const store = await buildPgStore(REFERENCE);
    const now = new Date(2026, 11, 2, 9, 0);
    const input = { spaceId: 1, date: '2026-12-03', start: '10:00', end: '12:00' };

    const results = await Promise.allSettled([
      createReservation(store, { id: 1 }, input, now),
      createReservation(store, { id: 2 }, input, now),
    ]);

    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect((await store.listReservations('2026-12-03')).length).toBe(4);
  });
});

describeWithDatabase('PostgreSQL transactions (HU-03)', () => {
  it('rolls back the whole transaction when a step fails', async () => {
    const store = await buildPgStore(REFERENCE);
    const reservation = {
      spaceId: 1,
      userId: 2,
      date: '2026-12-03',
      start: '14:00',
      end: '15:00',
      status: 'confirmada',
    };
    const failed = store.transaction(async (tx) => {
      await tx.lockForReservation(1, 2);
      await tx.insertReservation(reservation);
      throw new Error('falla a propósito');
    });

    await expect(failed).rejects.toThrow('falla a propósito');
    expect(await store.listReservationsByUser(2)).toHaveLength(1);
  });
});
