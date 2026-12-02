const { findAvailable, MESSAGES } = require('../../src/services/availability-service');
const { buildMemoryStore, createSeed, createStore, rejectionOf } = require('../helpers');

// Wednesday, December 2, 2026 at 09:00. The seed reservations are on Thursday, December 3.
const NOW = new Date(2026, 11, 2, 9, 0);
const DAY = '2026-12-03';
const store = buildMemoryStore('2026-12-02');

const search = (filters) => findAvailable(store, { date: DAY, ...filters }, NOW);
const names = async (result) => (await result).map((space) => space.name);
const failure = (filters) => rejectionOf(() => search(filters));

describe('availabilityService.findAvailable (HU-02)', () => {
  it('CA-02.1 shows only spaces without reservations or blocks in the range', async () => {
    const result = await names(search({ start: '10:00', end: '12:00' }));

    expect(result).toHaveLength(7);
    expect(result).not.toContain('Cubículo C-104');
    expect(result).not.toContain('Cubículo C-110');
    expect(result).not.toContain('Sala de estudio S-2');
    expect(result).toContain('Cubículo C-101');
  });

  it('treats a range that ends when a reservation starts as available', async () => {
    const result = await names(search({ start: '12:00', end: '13:00' }));

    expect(result).toContain('Cubículo C-104');
    expect(result).not.toContain('Cubículo C-110');
  });

  it('filters by space type and minimum capacity', async () => {
    const result = search({ start: '13:00', end: '14:00', type: 'Cubículo', capacity: '5' });

    expect(await names(result)).toEqual(['Cubículo C-104', 'Cubículo C-108']);
  });

  it('CA-02.2 returns an empty list when every space is busy', async () => {
    const seed = createSeed('2026-12-02');
    const block = { date: DAY, start: '07:00', end: '21:00', reason: 'Evento' };
    const blocks = seed.spaces.map((space) => ({ ...block, id: space.id, spaceId: space.id }));
    const filters = { date: DAY, start: '09:00', end: '10:00' };

    expect(await findAvailable(createStore({ ...seed, blocks }), filters, NOW)).toEqual([]);
    expect(MESSAGES.empty).toBe('No hay espacios disponibles en este horario');
  });

  it('accepts today as a valid date', async () => {
    expect(await search({ date: '2026-12-02', start: '15:00', end: '16:00' })).toHaveLength(10);
  });
});

describe('availabilityService.findAvailable validations (HU-02)', () => {
  it('CA-02.3 rejects a past date or a date that does not exist', async () => {
    const expected = { status: 400, message: MESSAGES.date };

    expect(await failure({ date: '2026-12-01', start: '10:00', end: '11:00' })).toMatchObject(
      expected,
    );
    expect(await failure({ date: '2026-02-30', start: '10:00', end: '11:00' })).toMatchObject(
      expected,
    );
  });

  it('CA-02.4 rejects times outside service hours and weekends', async () => {
    const expected = { status: 400, message: MESSAGES.outOfService };

    expect(await failure({ start: '06:00', end: '08:00' })).toMatchObject(expected);
    expect(await failure({ start: '20:00', end: '22:00' })).toMatchObject(expected);
    expect(await failure({ date: '2026-12-05', start: '10:00', end: '11:00' })).toMatchObject(
      expected,
    );
  });

  it('rejects a range whose end is not after its start', async () => {
    const expected = { status: 400, message: MESSAGES.range };

    expect(await failure({ start: '12:00', end: '12:00' })).toMatchObject(expected);
    expect(await failure({ start: '12:00', end: 'mediodía' })).toMatchObject(expected);
  });
});
