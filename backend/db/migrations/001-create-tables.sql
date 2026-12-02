-- UniReserva: tablas iniciales (S2-02, UR-34).
-- Los nombres de tablas y columnas van en snake_case; el repositorio los traduce a camelCase.

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  role VARCHAR(20) NOT NULL
    CHECK (role IN ('estudiante', 'docente', 'encargado', 'administrador')),
  password_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE spaces (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('Cubículo', 'Sala', 'Laboratorio')),
  capacity INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 200),
  equipment TEXT[] NOT NULL DEFAULT '{}',
  status VARCHAR(20) NOT NULL DEFAULT 'activo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CA-06.2: el nombre no se repite aunque cambien las mayúsculas.
CREATE UNIQUE INDEX spaces_name_unique ON spaces (lower(name));

CREATE TABLE reservations (
  id SERIAL PRIMARY KEY,
  space_id INTEGER NOT NULL REFERENCES spaces (id),
  user_id INTEGER NOT NULL REFERENCES users (id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'activa',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (start_time < end_time)
);

CREATE INDEX reservations_date_index ON reservations (date, space_id);

CREATE TABLE blocks (
  id SERIAL PRIMARY KEY,
  space_id INTEGER NOT NULL REFERENCES spaces (id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason VARCHAR(200) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (start_time < end_time)
);

CREATE INDEX blocks_date_index ON blocks (date, space_id);
