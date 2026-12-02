const request = require('supertest');
const { EMAILS, buildApp, bearer, loginAs, nextServiceDay, today } = require('../helpers');

const AVAILABLE_URL = '/api/v1/spaces/available';
let app;

beforeAll(async () => {
  app = await buildApp();
});
const day = nextServiceDay(today());

const search = async (query) => {
  const token = await loginAs(app, EMAILS.student);
  return request(app).get(AVAILABLE_URL).query(query).set(bearer(token));
};

describe('GET /api/v1/spaces/available (HU-02)', () => {
  it('CA-02.1 answers 200 only with the free spaces of the range', async () => {
    const response = await search({ date: day, start: '10:00', end: '12:00' });
    const names = response.body.data.map((space) => space.name);

    expect(response.status).toBe(200);
    expect(names).toHaveLength(7);
    expect(names).not.toContain('Cubículo C-104');
  });

  it('CA-02.3 answers 400 with "Seleccione una fecha vigente" for a past date', async () => {
    const response = await search({ date: '2020-01-06', start: '10:00', end: '12:00' });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Seleccione una fecha vigente');
  });

  it('CA-02.4 answers 400 for a time outside service hours', async () => {
    const response = await search({ date: day, start: '06:00', end: '08:00' });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe(
      'El horario seleccionado está fuera del horario de servicio',
    );
  });

  it('answers 401 without a session', async () => {
    const response = await request(app).get(AVAILABLE_URL).query({ date: day });

    expect(response.status).toBe(401);
  });
});
