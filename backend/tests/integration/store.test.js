const { buildMemoryStore, buildPgStore, usePostgres } = require('../helpers');

// The seed reservations and the block are on Thursday, December 3, 2026.
const REFERENCE = '2026-12-02';
const DAY = '2026-12-03';
const newSpace = { name: 'Sala S-9', type: 'Sala', capacity: 6, equipment: ['Pizarrón'] };

// The same contract for both stores, so the services work with either one (S2-02).
const stores = [['memory', async () => buildMemoryStore(REFERENCE)]];
if (usePostgres()) {
  stores.push(['PostgreSQL', () => buildPgStore(REFERENCE)]);
}

/** Builds a new store before each test and returns an object that holds it. */
const freshStore = (build) => {
  const holder = {};
  beforeEach(async () => {
    holder.store = await build();
  });
  return holder;
};

describe.each(stores)('%s store: users and spaces', (label, build) => {
  const holder = freshStore(build);

  it('finds a user by email with the password hash, or returns null', async () => {
    const user = await holder.store.findUserByEmail('luis.ramos@itson.edu.mx');

    expect(user).toMatchObject({ id: 3, name: 'Luis Ramos', role: 'encargado' });
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(await holder.store.findUserByEmail('nadie@itson.edu.mx')).toBeNull();
  });

  it('lists the 10 seed spaces with their equipment as a list', async () => {
    const spaces = await holder.store.listSpaces();

    expect(spaces).toHaveLength(10);
    expect(spaces[0]).toEqual({
      id: 1,
      name: 'Cubículo C-101',
      type: 'Cubículo',
      capacity: 4,
      equipment: ['Pizarrón', 'Contacto'],
      status: 'activo',
    });
  });

  it('finds a space by id and returns null for an unknown or invalid id', async () => {
    expect(await holder.store.findSpaceById(4)).toMatchObject({ name: 'Laboratorio LV-300' });
    expect(await holder.store.findSpaceById(99)).toBeNull();
    expect(await holder.store.findSpaceById(Number('abc'))).toBeNull();
  });
});

describe.each(stores)('%s store: changes', (label, build) => {
  const holder = freshStore(build);

  it('inserts a space with the next id and keeps it', async () => {
    const created = await holder.store.insertSpace({ ...newSpace, status: 'activo' });

    expect(created).toEqual({ ...newSpace, id: 11, status: 'activo' });
    expect(await holder.store.findSpaceById(11)).toEqual(created);
  });

  it('updates a space without changing its id', async () => {
    const updated = await holder.store.updateSpace(2, { name: 'Cubículo C-104', capacity: 8 });

    expect(updated).toMatchObject({ id: 2, name: 'Cubículo C-104', capacity: 8, type: 'Cubículo' });
    expect(await holder.store.updateSpace(99, { capacity: 8 })).toBeNull();
  });

  it('returns copies, so changing a result does not change the store', async () => {
    const [first] = await holder.store.listSpaces();
    first.name = 'Cambiado';

    expect((await holder.store.findSpaceById(1)).name).toBe('Cubículo C-101');
  });
});

describe.each(stores)('%s store: reservations and blocks', (label, build) => {
  const holder = freshStore(build);

  it('lists the reservations of a date with "YYYY-MM-DD" and "HH:MM"', async () => {
    const reservations = await holder.store.listReservations(DAY);

    expect(reservations).toHaveLength(3);
    expect(reservations[0]).toEqual({
      id: 1,
      spaceId: 2,
      userId: 1,
      date: DAY,
      start: '10:00',
      end: '12:00',
      status: 'confirmada',
    });
    expect(await holder.store.listReservations('2026-12-04')).toEqual([]);
  });

  it('lists the blocks of a date with their reason', async () => {
    expect(await holder.store.listBlocks(DAY)).toEqual([
      {
        id: 1,
        spaceId: 3,
        date: DAY,
        start: '07:00',
        end: '21:00',
        reason: 'Mantenimiento del aire acondicionado',
      },
    ]);
  });
});

describe.each(stores)('%s store: reservation writes (HU-03)', (label, build) => {
  const holder = freshStore(build);
  const mine = {
    spaceId: 1,
    userId: 2,
    date: DAY,
    start: '14:00',
    end: '15:00',
    status: 'confirmada',
  };

  it('inserts a reservation with the next id and lists it for its user', async () => {
    const created = await holder.store.insertReservation(mine);

    expect(created).toEqual({ ...mine, id: 4 });
    expect(await holder.store.listReservationsByUser(2)).toEqual([
      {
        id: 2,
        spaceId: 5,
        userId: 2,
        date: DAY,
        start: '11:00',
        end: '13:00',
        status: 'confirmada',
      },
      created,
    ]);
  });
});
