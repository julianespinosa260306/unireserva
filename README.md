# UniReserva

Sistema web de reservación de espacios universitarios (cubículos, salas y laboratorios).

Proyecto final de **Calidad de Software (CalidadSW), grupo 8lmv, ITSON**. Equipo 6.

| Integrante | Rol Scrum |
|---|---|
| Paul Candelario Seañez Villalobos | Product Owner |
| Alejandro Erro González | Scrum Master |
| Christian Daniel Valencia Patrón | Developer |
| Ricardo Orduño Camacho | Developer |
| Julian Espinosa Llanos | Developer |

## Meta del producto

Que cualquier integrante de la comunidad universitaria pueda consultar y reservar un espacio disponible en menos de 2 minutos, sin empalmes de horario y con información de uso para quienes administran los espacios.

## Estructura

```
.github/      Plantilla de Pull Request y flujo de integración continua (CI)
backend/      API REST (Node.js + Express), pruebas con Jest y Supertest
frontend/     Interfaz web (React + Vite)
docs/         Prototipo de alta fidelidad y documentación
```

## Incremento 1 (Sprint 1)

| Historia | Qué incluye |
|---|---|
| HU-01 Iniciar sesión | `POST /api/v1/auth/login` con dominio institucional, contraseña con bcrypt y token JWT (HS256); pantalla de inicio de sesión. |
| HU-02 Consultar espacios | `GET /api/v1/spaces/available` con fecha, horario, tipo y capacidad; excluye reservaciones y bloqueos; pantalla Buscar espacios. |
| HU-03 Reservar un espacio | `POST /api/v1/reservations` (estudiante o docente) con duración máxima de 2 horas, sin empalmes y con máximo 2 reservaciones activas; `GET /api/v1/reservations/mine`; pantallas Confirmar reservación y Mis reservaciones. |
| HU-06 Registrar y editar espacios | `GET`, `POST` y `PUT /api/v1/spaces` (alta y edición solo para el rol encargado); pantalla Catálogo de espacios. |

**Datos.** Desde el Sprint 2 la API usa PostgreSQL cuando existe `DATABASE_URL`, y los datos se conservan al reiniciar el servidor. Sin esa variable usa los datos semilla en memoria (`backend/src/data/seed.js`), que se reinician al detener el servidor; así se puede probar sin instalar una base de datos.

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
# 1) API en http://localhost:3000
cd backend
npm install
npm test          # pruebas con cobertura (mínimo 70 % en services/)
npm run lint      # ESLint (guía Airbnb)
JWT_SECRET=un-secreto-largo npm start   # sin JWT_SECRET el servidor no arranca

# 2) Interfaz en http://localhost:5173 (en otra terminal)
cd frontend
npm install
npm run dev
```

Para servir todo desde el puerto 3000, ejecuta `npm run build` en `frontend` y luego `JWT_SECRET=un-secreto-largo npm start` en `backend`. Las variables disponibles están en `.env.example`.

### Staging en Render

`render.yaml` describe el ambiente de staging: un servicio web con la API y el frontend compilado, y una base PostgreSQL 16, ambos en el plan gratuito. Render despliega la rama `develop` cada vez que cambia.

1. En el panel de Render: **New > Blueprint** y elegir este repositorio (la primera vez pide conectar GitHub).
2. Render crea `unireserva-db` y `unireserva-staging`, genera `JWT_SECRET` y pasa `DATABASE_URL` al servicio.
3. Al arrancar, el servicio corre `db:migrate` y `db:seed` (este solo carga datos si la base está vacía) y luego `npm start`.

El plan gratuito apaga el servicio tras unos minutos sin uso; la primera petición después tarda en responder. Staging usa solo los datos semilla y las cuentas de prueba: nunca datos ni contraseñas reales.

### Pruebas de extremo a extremo (Cypress)

`frontend/cypress/e2e/demo.cy.js` recorre los 4 pasos de la demostración del incremento: inicio de sesión, alta en el catálogo, búsqueda y validaciones de fecha. El CI las ejecuta en el job E2E y guarda las capturas como artefacto. En local:

```bash
cd frontend && npm run build
cd ../backend && JWT_SECRET=un-secreto-largo npm start   # deja la API corriendo
cd ../frontend && npm run test:e2e                       # en otra terminal
```

### Con PostgreSQL

Requisito: PostgreSQL 16. Con Docker se puede levantar así:

```bash
docker run -d --name unireserva-db -p 5432:5432 \
  -e POSTGRES_USER=unireserva -e POSTGRES_PASSWORD=unireserva -e POSTGRES_DB=unireserva postgres:16

cd backend
export DATABASE_URL=postgres://unireserva:unireserva@localhost:5432/unireserva
export JWT_SECRET=un-secreto-largo
npm run db:migrate           # crea las tablas de db/migrations y anota cada una en schema_migrations
npm run db:seed              # carga los datos semilla solo si la base no tiene usuarios
npm run db:seed -- --reset   # vacía las tablas y vuelve a cargar los datos semilla
npm start
```

Las tablas y columnas van en snake_case (`users`, `spaces`, `reservations`, `blocks`). Para un cambio de esquema se agrega un archivo nuevo en `db/migrations` (por ejemplo `002-...sql`); nunca se edita uno ya aplicado.

Las pruebas usan PostgreSQL solo si existe `TEST_DATABASE_URL`, una base aparte, porque la vacían y la vuelven a llenar en cada prueba. Sin esa variable usan el almacén en memoria:

```bash
createdb -h localhost -U unireserva unireserva_test
TEST_DATABASE_URL=postgres://unireserva:unireserva@localhost:5432/unireserva_test npm test
```

### Cuentas de prueba

Contraseña de todas: `UniReserva2026!` (datos de prueba, nunca cuentas reales).

| Rol | Correo |
|---|---|
| Estudiante | ana.lopez@potros.itson.edu.mx |
| Docente | jorge.valdez@itson.edu.mx |
| Encargado de espacio | luis.ramos@itson.edu.mx |
| Administrador | maria.soto@itson.edu.mx |

Los datos semilla incluyen reservaciones y un bloqueo por mantenimiento en el siguiente día hábil, para comprobar que la búsqueda solo muestra espacios libres.

## Gestión del trabajo

- Tablero Kanban y Bug Tracking: Jira, proyecto **UniReserva (clave UR)**.
- Ramas: `main` (liberado) y `develop` (integración). Trabajo en `feature/UR-n-descripcion`.
- Commits: Conventional Commits con la clave de Jira, por ejemplo `feat(spaces): add search endpoint [UR-8]`.
- Ver [CONTRIBUTING.md](CONTRIBUTING.md) para la Definición de Terminado y las reglas de Pull Request.
