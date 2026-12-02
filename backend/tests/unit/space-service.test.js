const spaceService = require('../../src/services/space-service');
const { buildStore, errorOf } = require('../helpers');

const { createSpace, updateSpace, listSpaces, MESSAGES } = spaceService;

const form = (changes = {}) => ({
  name: 'Cubículo C-120',
  type: 'Cubículo',
  capacity: 4,
  equipment: 'Pizarrón, Pantalla',
  ...changes,
});

let store;

beforeEach(() => {
  store = buildStore('2026-12-02');
});

describe('spaceService.createSpace (HU-06)', () => {
  it('CA-06.1 registers the space and it appears in the catalog', () => {
    const created = createSpace(store, form());

    expect(created).toMatchObject({ id: 11, name: 'Cubículo C-120', capacity: 4 });
    expect(created.equipment).toEqual(['Pizarrón', 'Pantalla']);
    expect(listSpaces(store).map((space) => space.name)).toContain('Cubículo C-120');
  });

  it('CA-06.2 rejects a name that already exists, ignoring case and spaces', () => {
    const error = errorOf(() => createSpace(store, form({ name: ' cubículo c-101 ' })));

    expect(error).toMatchObject({ status: 409, message: MESSAGES.duplicate });
    expect(listSpaces(store)).toHaveLength(10);
  });

  it('CA-06.3 marks the empty required fields and does not save', () => {
    const error = errorOf(() => createSpace(store, form({ name: ' ', capacity: '' })));

    expect(error).toMatchObject({ status: 400, message: MESSAGES.required });
    expect(error.details.fields).toEqual(['name', 'capacity']);
    expect(listSpaces(store)).toHaveLength(10);
  });

  it('CA-06.1 accepts only an integer capacity greater than 0', () => {
    [0, -2, 2.5, 'abc'].forEach((capacity) => {
      const error = errorOf(() => createSpace(store, form({ capacity })));

      expect(error).toMatchObject({ status: 400, message: MESSAGES.capacity });
    });
  });

  it('rejects a space type outside the catalog', () => {
    const error = errorOf(() => createSpace(store, form({ type: 'Auditorio' })));

    expect(error).toMatchObject({ status: 400, message: MESSAGES.type });
  });
});

describe('spaceService.updateSpace (HU-06)', () => {
  const reservationDay = '2026-12-03';

  it('CA-06.4 updates the data and keeps the existing reservations', () => {
    const before = store.listReservations(reservationDay);
    const updated = updateSpace(store, 2, form({ name: 'Cubículo C-104', capacity: 8 }));

    expect(updated).toMatchObject({ id: 2, name: 'Cubículo C-104', capacity: 8 });
    expect(store.listReservations(reservationDay)).toEqual(before);
  });

  it('rejects the name of another space', () => {
    const error = errorOf(() => updateSpace(store, 2, form({ name: 'Cubículo C-101' })));

    expect(error).toMatchObject({ status: 409, message: MESSAGES.duplicate });
  });

  it('answers 404 when the space does not exist', () => {
    expect(errorOf(() => updateSpace(store, 99, form()))).toMatchObject({ status: 404 });
  });
});

describe('spaceService.listSpaces', () => {
  it('returns the catalog sorted by name', () => {
    const names = listSpaces(store).map((space) => space.name);

    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
    expect(names).toHaveLength(10);
  });
});
