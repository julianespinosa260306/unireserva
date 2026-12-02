const toList = (value) => {
  const items = String(value).split(',');
  return items.map((item) => item.trim().toLowerCase()).filter(Boolean);
};

const DEFAULT_DOMAINS = 'potros.itson.edu.mx,itson.edu.mx';

/**
 * Business rules and settings shared by the API.
 * Values can be overridden with environment variables (see .env.example).
 */
const config = {
  institutionalDomains: toList(process.env.INSTITUTIONAL_DOMAINS || DEFAULT_DOMAINS),
  serviceHours: { open: '07:00', close: '21:00' },
  serviceDays: [1, 2, 3, 4, 5],
  spaceTypes: ['Cubículo', 'Sala', 'Laboratorio'],
  maxCapacity: 200,
  tokenTtlSeconds: 8 * 60 * 60,
  tokenSecret: process.env.JWT_SECRET || 'unireserva-dev-secret',
};

module.exports = config;
