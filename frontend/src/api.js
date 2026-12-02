const BASE_URL = '/api/v1';

/** Error returned by the API, with its HTTP status and the invalid fields. */
export class ApiError extends Error {
  constructor(message, status, fields = []) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/**
 * Calls the UniReserva API and returns the `data` field of the response.
 * @param {string} path Path after /api/v1.
 * @param {{ method?: string, token?: string, body?: object }} [options] Request options.
 */
export async function api(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No hay conexión con el servidor; intenta de nuevo', 0);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = payload.error || {};
    throw new ApiError(
      error.message || 'Ocurrió un error inesperado',
      response.status,
      error.fields,
    );
  }
  return payload.data;
}
