const config = require('../config');
const AppError = require('../utils/app-error');

const MESSAGES = {
  required: 'Completa los campos obligatorios',
  duplicate: 'Ya existe un espacio con ese nombre',
  capacity: 'La capacidad debe ser un número entero mayor a 0',
  type: 'Selecciona un tipo de espacio válido',
  notFound: 'El espacio no existe',
};

const REQUIRED_FIELDS = ['name', 'type', 'capacity'];

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

const toEquipment = (value) => {
  const items = Array.isArray(value) ? value : String(value || '').split(',');
  return items.map((item) => String(item).trim()).filter(Boolean);
};

/**
 * Validates and normalizes the space form (CA-06.1 and CA-06.3).
 * @param {object} input Values captured by the space manager.
 * @returns {{ name: string, type: string, capacity: number, equipment: string[] }} Clean values.
 * @throws {AppError} 400 with the list of empty or invalid fields.
 */
const validateSpace = (input) => {
  const missing = REQUIRED_FIELDS.filter((field) => isBlank(input[field]));
  if (missing.length > 0) {
    throw new AppError(400, MESSAGES.required, { fields: missing });
  }
  const capacity = Number(input.capacity);
  if (!Number.isInteger(capacity) || capacity <= 0 || capacity > config.maxCapacity) {
    throw new AppError(400, MESSAGES.capacity, { fields: ['capacity'] });
  }
  if (!config.spaceTypes.includes(input.type)) {
    throw new AppError(400, MESSAGES.type, { fields: ['type'] });
  }
  return {
    name: String(input.name).trim(),
    type: input.type,
    capacity,
    equipment: toEquipment(input.equipment),
  };
};

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

const assertUniqueName = async (store, name, ownId) => {
  const isTaken = (space) => space.id !== ownId && sameName(space.name, name);
  const spaces = await store.listSpaces();
  if (spaces.some(isTaken)) {
    throw new AppError(409, MESSAGES.duplicate, { fields: ['name'] });
  }
};

/**
 * Lists the catalog sorted by name.
 * @param {object} store Data store.
 * @returns {Promise<object[]>} Registered spaces.
 */
const listSpaces = async (store) => {
  const spaces = await store.listSpaces();
  return spaces.sort((a, b) => a.name.localeCompare(b.name, 'es'));
};

/**
 * Registers a new space in the catalog (CA-06.1 and CA-06.2).
 * @param {object} store Data store.
 * @param {object} input Space form values.
 * @returns {Promise<object>} Created space.
 */
const createSpace = async (store, input) => {
  const values = validateSpace(input);
  await assertUniqueName(store, values.name);
  return store.insertSpace({ ...values, status: 'activo' });
};

/**
 * Updates the data of a space without changing its reservations (CA-06.4).
 * @param {object} store Data store.
 * @param {number} id Space id.
 * @param {object} input Space form values.
 * @returns {Promise<object>} Updated space.
 */
const updateSpace = async (store, id, input) => {
  if (!(await store.findSpaceById(id))) {
    throw new AppError(404, MESSAGES.notFound);
  }
  const values = validateSpace(input);
  await assertUniqueName(store, values.name, id);
  return store.updateSpace(id, values);
};

module.exports = { listSpaces, createSpace, updateSpace, validateSpace, MESSAGES };
