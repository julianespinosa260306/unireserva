const copy = (item) => ({ ...item });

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
  let nextSpaceId = Math.max(0, ...data.spaces.map((space) => space.id)) + 1;
  const findSpace = (id) => data.spaces.find((space) => space.id === id);

  return {
    findUserByEmail: async (email) => {
      const user = data.users.find((item) => item.email === email);
      return user ? copy(user) : null;
    },
    listSpaces: async () => data.spaces.map(copy),
    findSpaceById: async (id) => (findSpace(id) ? copy(findSpace(id)) : null),
    insertSpace: async (space) => {
      const created = { ...space, id: nextSpaceId };
      nextSpaceId += 1;
      data.spaces.push(created);
      return copy(created);
    },
    updateSpace: async (id, changes) => {
      const index = data.spaces.findIndex((space) => space.id === id);
      if (index === -1) {
        return null;
      }
      data.spaces[index] = { ...data.spaces[index], ...changes, id };
      return copy(data.spaces[index]);
    },
    listReservations: async (date) =>
      data.reservations.filter((item) => item.date === date).map(copy),
    listBlocks: async (date) => data.blocks.filter((item) => item.date === date).map(copy),
  };
};

module.exports = { createStore };
