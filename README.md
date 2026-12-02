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
| HU-06 Registrar y editar espacios | `GET`, `POST` y `PUT /api/v1/spaces` (alta y edición solo para el rol encargado); pantalla Catálogo de espacios. |

En este incremento los datos viven **en memoria** con datos semilla (`backend/src/data/seed.js`) y se reinician al detener el servidor. La migración a PostgreSQL está planeada para el Sprint 2.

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
