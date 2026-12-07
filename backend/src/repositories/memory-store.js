const copy = (item) => ({ ...item });

const nextId = (items) => Math.max(0, ...items.map((item) => item.id)) + 1;

/** Catalog operations (HU-06) over the in-memory data. */
const spaceOperations = (data) => {
  const findSpace = (id) => data.spaces.find((space) => space.id === id);
  return {
    listSpaces: async () => data.spaces.map(copy),
    findSpaceById: async (id) => (findSpace(id) ? copy(findSpace(id)) : null),
    insertSpace: async (space) => {
      const created = { ...space, id: nextId(data.spaces) };
      data.spaces.push(created);
      return copy(created);
    },
    updateSpace: async (id, changes) => {
      const index = data.spaces.findIndex((space) => space.id === id);
      if (index === -1) {
        return null;
      }
      const updated = { ...data.spaces[index], ...changes, id };
      data.spaces.splice(index, 1, updated);
      return copy(updated);
    },
  };
};

/** Reservation and block operations (HU-02 and HU-03) over the in-memory data. */
const reservationOperations = (data) => ({
  listReservations: async (date) =>
    data.reservations.filter((item) => item.date === date).map(copy),
  listReservationsByUser: async (userId) =>
    data.reservations.filter((item) => item.userId === userId).map(copy),
  insertReservation: async (reservation) => {
    const created = { ...reservation, id: nextId(data.reservations) };
    data.reservations.push(created);
    return copy(created);
  },
  listBlocks: async (date) => data.blocks.filter((item) => item.date === date).map(copy),
});

/**
 * In-memory data store, used when DATABASE_URL is not set and in the unit tests.
 * Its operations are async and return copies, like the PostgreSQL store
 * (pg-store.js), so the services do not depend on which one they receive.
 * @param {{ users: object[], spaces: object[], reservations: object[], blocks: object[] }} seed
 *   Initial data.
 * @returns {object} Store operations; each one returns a promise.
 */
const createStore = (seed) => {
  const data = {
    users: seed.users.map(copy),
    spaces: seed.spaces.map(copy),
    reservations: seed.reservations.map(copy),
    blocks: seed.blocks.map(copy),
  };
  let queue = Promise.resolve();
  const store = {
    findUserByEmail: async (email) => {
      const user = data.users.find((item) => item.email === email);
      return user ? copy(user) : null;
    },
    ...spaceOperations(data),
    ...reservationOperations(data),
    // Transactions run one after another, so two reservations cannot interleave.
    transaction: (work) => {
      const run = queue.then(() => work(store));
      queue = run.catch(() => {});
      return run;
    },
    lockForReservation: async () => {},
  };
  return store;
};

module.exports = { createStore };
