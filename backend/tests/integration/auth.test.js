const request = require('supertest');
const { EMAILS, DEMO_PASSWORD, buildApp } = require('../helpers');

const LOGIN_URL = '/api/v1/auth/login';
let app;

beforeAll(async () => {
  app = await buildApp();
});

const login = (email, password) => request(app).post(LOGIN_URL).send({ email, password });

describe('POST /api/v1/auth/login (HU-01)', () => {
  it('CA-01.1 answers 200 with a token in less than 3 seconds', async () => {
    const startedAt = Date.now();
    const response = await login(EMAILS.student, DEMO_PASSWORD);

    expect(response.status).toBe(200);
    expect(response.body.data.user).toMatchObject({ role: 'estudiante' });
    expect(typeof response.body.data.token).toBe('string');
    expect(Date.now() - startedAt).toBeLessThan(3000);
  });

  it('CA-01.2 answers 401 with "Credenciales incorrectas"', async () => {
    const response = await login(EMAILS.student, 'incorrecta');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ data: null, error: { message: 'Credenciales incorrectas' } });
  });

  it('CA-01.3 answers 400 with "Use su correo institucional"', async () => {
    const response = await login('ana.lopez@gmail.com', DEMO_PASSWORD);

    expect(response.status).toBe(400);
    expect(response.body.error).toEqual({
      message: 'Use su correo institucional',
      fields: ['email'],
    });
  });

  it('answers 400 when the body is not valid JSON', async () => {
    const response = await request(app)
      .post(LOGIN_URL)
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('El formato de los datos no es válido');
  });
});
