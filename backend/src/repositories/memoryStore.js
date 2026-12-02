const copy = (item) => ({ ...item });

/**
 * In-memory data store used in Sprint 1. It exposes the same operations that the
 * PostgreSQL repositories will offer, so the services do not change when it is replaced.
 * @param {{ users: object[], spaces: object[], reservations: object[], blocks: object[] }} seed
 *   Initial data.
 * @returns {object} Store operations.
 */
const createStore = (seed) => {
  const data = {
    users: seed.users.map(copy),
    spaces: seed.spaces.map(copy),
    reservations: seed.reservations.map(copy),
    blocks: seed.blocks.map(copy),
  };
  let nextSpaceId = Math.max(0, ...data.spaces.map((space) => space.id)) + 1;

  return {
    findUserByEmail: (email) => data.users.find((user) => user.email === email) || null,
    listSpaces: () => data.spaces.map(copy),
    findSpaceById: (id) => data.spaces.find((space) => space.id === id) || null,
    insertSpace: (space) => {
      const created = { ...space, id: nextSpaceId };
      nextSpaceId += 1;
      data.spaces.push(created);
      return copy(created);
    },
    updateSpace: (id, changes) => {
      const index = data.spaces.findIndex((space) => space.id === id);
      data.spaces[index] = { ...data.spaces[index], ...changes, id };
      return copy(data.spaces[index]);
    },
    listReservations: (date) => data.reservations.filter((item) => item.date === date).map(copy),
    listBlocks: (date) => data.blocks.filter((item) => item.date === date).map(copy),
  };
};

module.exports = { createStore };
