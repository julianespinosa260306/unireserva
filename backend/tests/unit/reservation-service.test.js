const { buildMemoryStore, rejectionOf } = require('../helpers');
const {
  createReservation,
  listMyReservations,
  isActive,
  folioOf,
  MESSAGES,
} = require('../../src/services/reservation-service');

// Wednesday, December 2, 2026 at 9:00. The seed reservations are on Thursday the 3rd.
const NOW = new Date(2026, 11, 2, 9, 0);
const DAY = '2026-12-03';
const ANA = { id: 1 };
const JORGE = { id: 2 };
const request = (changes = {}) => ({
  spaceId: 1,
  date: DAY,
  start: '10:00',
  end: '12:00',
  ...changes,
});

/** Gives each test a new memory store with the seed data. */
const freshStore = () => {
  const holder = {};
  beforeEach(() => {
    holder.store = buildMemoryStore('2026-12-02');
  });
  return holder;
};

describe('reservationService.createReservation: CA-03.1 and CA-03.2', () => {
  const holder = freshStore();

  it('CA-03.1 confirms the reservation and the time stops being available', async () => {
    const created = await createReservation(holder.store, JORGE, request(), NOW);

    expect(created).toMatchObject({
      folio: 'R-0004',
      spaceName: 'Cubículo C-101',
      status: 'confirmada',
    });
    const again = await rejectionOf(() => createReservation(holder.store, ANA, request(), NOW));
    expect(again).toMatchObject({ status: 409, message: MESSAGES.taken });
  });

  it('CA-03.2 rejects a time that someone else already reserved, even in part', async () => {
    const error = await rejectionOf(() =>
      createReservation(
        holder.store,
        JORGE,
        request({ spaceId: 2, start: '11:00', end: '12:30' }),
        NOW,
      ),
    );

    expect(error).toMatchObject({ status: 409, message: MESSAGES.taken });
  });

  it('CA-03.2 also rejects a space blocked for maintenance', async () => {
    const error = await rejectionOf(() =>
      createReservation(holder.store, JORGE, request({ spaceId: 3 }), NOW),
    );

    expect(error).toMatchObject({ status: 409, message: MESSAGES.taken });
  });
});

describe('reservationService.createReservation: CA-03.3 and CA-03.4', () => {
  const holder = freshStore();

  it('CA-03.3 rejects a third active reservation', async () => {
    await createReservation(holder.store, ANA, request(), NOW);
    const error = await rejectionOf(() =>
      createReservation(
        holder.store,
        ANA,
        request({ spaceId: 8, start: '14:00', end: '15:00' }),
        NOW,
      ),
    );

    expect(error).toMatchObject({ status: 409, message: MESSAGES.limit });
  });

  it('CA-03.4 rejects more than 2 hours and accepts exactly 2', async () => {
    const error = await rejectionOf(() =>
      createReservation(holder.store, JORGE, request({ end: '12:30' }), NOW),
    );

    expect(error).toMatchObject({ status: 400, message: MESSAGES.duration });
    expect(await createReservation(holder.store, JORGE, request(), NOW)).toMatchObject({
      end: '12:00',
    });
  });
});

describe('reservationService.createReservation: other rules', () => {
  const holder = freshStore();

  it('rejects past dates, times outside service hours, past times and unknown spaces', async () => {
    const attempts = [
      request({ date: '2026-12-01' }),
      request({ date: '2026-12-05' }),
      request({ date: '2026-12-02', start: '08:00', end: '09:00' }),
      request({ spaceId: 99 }),
    ].map((input) => rejectionOf(() => createReservation(holder.store, JORGE, input, NOW)));

    const statuses = (await Promise.all(attempts)).map((error) => [error.status, error.message]);
    expect(statuses).toEqual([
      [400, 'Seleccione una fecha vigente'],
      [400, 'El horario seleccionado está fuera del horario de servicio'],
      [400, MESSAGES.past],
      [404, MESSAGES.space],
    ]);
  });

  it('CA-03.2 lets only one of two simultaneous requests take the same time', async () => {
    const results = await Promise.allSettled([
      createReservation(holder.store, ANA, request(), NOW),
      createReservation(holder.store, JORGE, request(), NOW),
    ]);

    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected']);
  });
});

describe('reservationService.listMyReservations and isActive', () => {
  it('lists the user reservations with folio and space, the active ones first', async () => {
    const store = buildMemoryStore('2026-12-02');
    const mine = await listMyReservations(store, ANA, NOW);

    expect(mine.active).toBe(1);
    expect(mine.maxActive).toBe(2);
    expect(mine.reservations.map((item) => [item.folio, item.spaceName, item.active])).toEqual([
      ['R-0001', 'Cubículo C-104', true],
      ['R-0003', 'Cubículo C-101', false],
    ]);
  });

  it('counts as active only a confirmed reservation that has not ended', () => {
    const base = { date: '2026-12-02', end: '10:00', status: 'confirmada' };

    expect(isActive(base, NOW)).toBe(true);
    expect(isActive({ ...base, end: '09:00' }, NOW)).toBe(false);
    expect(isActive({ ...base, date: '2026-12-01' }, NOW)).toBe(false);
    expect(isActive({ ...base, status: 'cancelada' }, NOW)).toBe(false);
    expect(folioOf(12)).toBe('R-0012');
  });
});
