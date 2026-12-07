# Changelog

Todas las versiones siguen [Versionado Semántico](https://semver.org/lang/es/).

## [Sin liberar]

### Agregado

- HU-03 Reservar un espacio: `POST /api/v1/reservations` y `GET /api/v1/reservations/mine` con CA-03.1 a CA-03.4, migración 002 (estado "confirmada"), pantallas Confirmar reservación y Mis reservaciones, y prueba Cypress (UR-58, UR-59 y UR-60).
- Blueprint de Render (`render.yaml`) para el ambiente de staging con PostgreSQL 16 (UR-38).
- Pruebas de extremo a extremo con Cypress para los 4 pasos de la demostración; el CI las ejecuta en un job nuevo (UR-39).
- Buscar espacios: cada tarjeta muestra el tipo de espacio con una etiqueta y un borde de color (UR-37).
- PostgreSQL 16: migraciones en `backend/db/migrations`, comandos `npm run db:migrate` y `npm run db:seed`, y repositorio `pg-store` con la misma interfaz que el almacén en memoria. Con `DATABASE_URL` los datos se conservan al reiniciar el servidor (UR-34).
- HU-01: inicio de sesión con correo institucional (`POST /api/v1/auth/login`), mensajes de CA-01.2 y CA-01.3, y pantalla de inicio de sesión.
- HU-02: búsqueda de espacios disponibles por fecha, horario, tipo y capacidad (`GET /api/v1/spaces/available`), mensajes de CA-02.2 a CA-02.4 y pantalla Buscar espacios.
- HU-06: catálogo de espacios con alta y edición para el rol encargado (`/api/v1/spaces`), validaciones de CA-06.1 a CA-06.4 y pantalla Catálogo de espacios.
- Datos semilla en memoria: 4 usuarios (uno por rol), 10 espacios, reservaciones y un bloqueo.
- Pruebas unitarias y de integración con umbral de cobertura de 70 % en `services/`.
- Interfaz web en React con Vite.
- Estructura inicial del repositorio, plantilla de Pull Request y flujo de CI.
- Endpoint `GET /api/v1/health` con su prueba de integración.
- Prototipo de alta fidelidad (6 pantallas) en `docs/prototipo`.

### Cambiado

- Archivos del backend en kebab-case y CI con tres jobs: convenciones (nombres de archivo y mensajes de commit), backend y frontend (UR-36).
- Las contraseñas usan bcrypt asíncrono en lugar de scrypt síncrono (UR-35).
- El CI del frontend ejecuta sus pruebas con `node --test` (UR-37).
- El almacén de datos y los servicios de espacios y disponibilidad son asíncronos; el CI ejecuta las pruebas del backend contra un servicio `postgres:16` (UR-34).

### Corregido

- Buscar espacios: al cambiar un filtro desaparecen el aviso y los resultados de la búsqueda anterior, y se ignora la respuesta de una búsqueda cuyos filtros cambiaron (UR-42).
- El inicio de sesión ya no bloquea el servidor: con 10 inicios de sesión simultáneos la búsqueda llegaba a 4.9 s (UR-44).
- `.env.example` usaba `INSTITUTIONAL_DOMAIN`; la API lee `INSTITUTIONAL_DOMAINS` (UR-45).

### Seguridad

- El servidor no arranca sin `JWT_SECRET` fuera de las pruebas (UR-35).
