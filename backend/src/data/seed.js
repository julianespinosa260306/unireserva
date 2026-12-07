const { hashPasswordSync } = require('../services/password-service');
const { addDays, weekdayOf } = require('../utils/time');

/** Password of the demo accounts. Test data only; never use real accounts. */
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'UniReserva2026!';

let demoPasswordHash;

/** bcrypt hash of the demo password, computed once per process. */
const demoHash = () => {
  demoPasswordHash = demoPasswordHash || hashPasswordSync(DEMO_PASSWORD);
  return demoPasswordHash;
};

const USERS = [
  { id: 1, name: 'Ana López', email: 'ana.lopez@potros.itson.edu.mx', role: 'estudiante' },
  { id: 2, name: 'Jorge Valdez', email: 'jorge.valdez@itson.edu.mx', role: 'docente' },
  { id: 3, name: 'Luis Ramos', email: 'luis.ramos@itson.edu.mx', role: 'encargado' },
  { id: 4, name: 'María Soto', email: 'maria.soto@itson.edu.mx', role: 'administrador' },
];

const space = (id, name, type, capacity, equipment) => ({
  id,
  name,
  type,
  capacity,
  equipment,
  status: 'activo',
});

const SPACES = [
  space(1, 'Cubículo C-101', 'Cubículo', 4, ['Pizarrón', 'Contacto']),
  space(2, 'Cubículo C-104', 'Cubículo', 6, ['Pantalla 50"', 'Pizarrón']),
  space(3, 'Sala de estudio S-2', 'Sala', 12, ['Proyector', 'Pizarrón']),
  space(4, 'Laboratorio LV-300', 'Laboratorio', 30, ['30 equipos', 'Proyector']),
  space(5, 'Cubículo C-110', 'Cubículo', 4, ['Pizarrón']),
  space(6, 'Sala de juntas S-5', 'Sala', 10, ['Pantalla', 'Videollamada']),
  space(7, 'Laboratorio LV-302', 'Laboratorio', 24, ['24 equipos']),
  space(8, 'Cubículo C-102', 'Cubículo', 4, ['Pizarrón']),
  space(9, 'Cubículo C-108', 'Cubículo', 8, ['Pantalla', 'Pizarrón']),
  space(10, 'Sala de estudio S-3', 'Sala', 8, ['Pizarrón']),
];

/**
 * First service day (Monday to Friday) after a date.
 * @param {string} today Date "YYYY-MM-DD".
 * @returns {string} Next service day.
 */
const nextServiceDay = (today) => {
  let date = addDays(today, 1);
  while ([0, 6].includes(weekdayOf(date))) {
    date = addDays(date, 1);
  }
  return date;
};

const BLOCK_REASON = 'Mantenimiento del aire acondicionado';

const slot = (id, spaceId, date, start, end) => ({ id, spaceId, date, start, end });

/**
 * Seed data: 4 users (one per role), 10 spaces, reservations and a maintenance block
 * on the next service day, so the search can show occupied spaces.
 * @param {string} today Date "YYYY-MM-DD" used as reference.
 * @returns {object} Data for createStore.
 */
const createSeed = (today) => {
  const day = nextServiceDay(today);
  return {
    users: USERS.map((user) => ({ ...user, passwordHash: demoHash() })),
    spaces: SPACES,
    reservations: [
      { ...slot(1, 2, day, '10:00', '12:00'), userId: 1, status: 'confirmada' },
      { ...slot(2, 5, day, '11:00', '13:00'), userId: 2, status: 'confirmada' },
      { ...slot(3, 1, day, '08:00', '09:00'), userId: 1, status: 'cancelada' },
    ],
    blocks: [{ ...slot(1, 3, day, '07:00', '21:00'), reason: BLOCK_REASON }],
  };
};

module.exports = { createSeed, nextServiceDay, DEMO_PASSWORD };
