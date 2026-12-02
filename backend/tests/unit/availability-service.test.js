const { findAvailable, MESSAGES } = require('../../src/services/availability-service');
const { buildStore, createSeed, createStore, errorOf } = require('../helpers');

// Wednesday, December 2, 2026 at 09:00. The seed reservations are on Thursday, December 3.
const NOW = new Date(2026, 11, 2, 9, 0);
const DAY = '2026-12-03';
const store = buildStore('2026-12-02');

const search = (filters) => findAvailable(store, { date: DAY, ...filters }, NOW);
const names = (spaces) => spaces.map((space) => space.name);
const failure = (filters) => errorOf(() => search(filters));

describe('availabilityService.findAvailable (HU-02)', () => {
  it('CA-02.1 shows only spaces without reservations or blocks in the range', () => {
    const result = names(search({ start: '10:00', end: '12:00' }));

    expect(result).toHaveLength(7);
    expect(result).not.toContain('Cubículo C-104');
    expect(result).not.toContain('Cubículo C-110');
    expect(result).not.toContain('Sala de estudio S-2');
    expect(result).toContain('Cubículo C-101');
  });

  it('treats a range that ends when a reservation starts as available', () => {
    const result = names(search({ start: '12:00', end: '13:00' }));

    expect(result).toContain('Cubículo C-104');
    expect(result).not.toContain('Cubículo C-110');
  });

  it('filters by space type and minimum capacity', () => {
    const result = search({ start: '13:00', end: '14:00', type: 'Cubículo', capacity: '5' });

    expect(names(result)).toEqual(['Cubículo C-104', 'Cubículo C-108']);
  });

  it('CA-02.2 returns an empty list when every space is busy', () => {
    const seed = createSeed('2026-12-02');
    const block = { date: DAY, start: '07:00', end: '21:00', reason: 'Evento' };
    const blocks = seed.spaces.map((space) => ({ ...block, id: space.id, spaceId: space.id }));
    const filters = { date: DAY, start: '09:00', end: '10:00' };

    expect(findAvailable(createStore({ ...seed, blocks }), filters, NOW)).toEqual([]);
    expect(MESSAGES.empty).toBe('No hay espacios disponibles en este horario');
  });

  it('accepts today as a valid date', () => {
    expect(search({ date: '2026-12-02', start: '15:00', end: '16:00' })).toHaveLength(10);
  });
});

describe('availabilityService.findAvailable validations (HU-02)', () => {
  it('CA-02.3 rejects a past date or a date that does not exist', () => {
    const expected = { status: 400, message: MESSAGES.date };

    expect(failure({ date: '2026-12-01', start: '10:00', end: '11:00' })).toMatchObject(expected);
    expect(failure({ date: '2026-02-30', start: '10:00', end: '11:00' })).toMatchObject(expected);
  });

  it('CA-02.4 rejects times outside service hours and weekends', () => {
    const expected = { status: 400, message: MESSAGES.outOfService };

    expect(failure({ start: '06:00', end: '08:00' })).toMatchObject(expected);
    expect(failure({ start: '20:00', end: '22:00' })).toMatchObject(expected);
    expect(failure({ date: '2026-12-05', start: '10:00', end: '11:00' })).toMatchObject(expected);
  });

  it('rejects a range whose end is not after its start', () => {
    const expected = { status: 400, message: MESSAGES.range };

    expect(failure({ start: '12:00', end: '12:00' })).toMatchObject(expected);
    expect(failure({ start: '12:00', end: 'mediodía' })).toMatchObject(expected);
  });
});
