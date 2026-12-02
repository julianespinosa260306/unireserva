# Frontend de UniReserva

Interfaz web en React con Vite. Implementa las pantallas del incremento 1 según el prototipo aprobado (`../docs/prototipo`):

| Pantalla | Archivo | Historia |
|---|---|---|
| Inicio de sesión | `src/pages/LoginPage.jsx` | HU-01 |
| Buscar espacios | `src/pages/SearchPage.jsx` | HU-02 |
| Catálogo de espacios | `src/pages/CatalogPage.jsx` | HU-06 |

## Ejecutar en desarrollo

```bash
npm install
npm run dev   # http://localhost:5173; las llamadas a /api van a http://localhost:3000
```

La API debe estar corriendo (`npm start` en `../backend`).

## Compilar

```bash
npm run build   # genera dist/, que el backend sirve en http://localhost:3000
```
