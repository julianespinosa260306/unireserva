const request = require('supertest');
const { buildApp, loginAs, nextServiceDay, today } = require('../helpers');

const DAY = nextServiceDay(today());
const reservation = { spaceId: 1, date: DAY, start: '10:00', end: '12:00' };

/** New app and student session before each test, with a helper to reserve. */
const setup = () => {
  const ctx = {};
  beforeEach(async () => {
    ctx.app = await buildApp();
    ctx.student = await loginAs(ctx.app, 'ana.lopez@potros.itson.edu.mx');
  });
  ctx.reserve = (token, body) =>
    request(ctx.app)
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  return ctx;
};

describe('POST /api/v1/reservations: CA-03.1 and CA-03.2', () => {
  const ctx = setup();

  it('CA-03.1 answers 201 with the confirmed reservation and it leaves the search', async () => {
    const response = await ctx.reserve(ctx.student, reservation);
    const search = await request(ctx.app)
      .get('/api/v1/spaces/available')
      .query({ date: DAY, start: '10:00', end: '12:00' })
      .set('Authorization', `Bearer ${ctx.student}`);

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ spaceName: 'Cubículo C-101', status: 'confirmada' });
    expect(response.body.data.folio).toMatch(/^R-\d{4}$/);
    expect(search.body.data.map((space) => space.name)).not.toContain('Cubículo C-101');
  });

  it('CA-03.2 answers 409 with "El horario ya no está disponible"', async () => {
    const response = await ctx.reserve(ctx.student, { ...reservation, spaceId: 2 });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('El horario ya no está disponible');
  });
});

describe('POST /api/v1/reservations: CA-03.3 and CA-03.4', () => {
  const ctx = setup();

  it('CA-03.3 answers 409 for a third active reservation', async () => {
    await ctx.reserve(ctx.student, reservation);
    const response = await ctx.reserve(ctx.student, { ...reservation, spaceId: 8 });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('Límite de 2 reservaciones activas alcanzado');
  });

  it('CA-03.4 answers 400 for more than 2 hours', async () => {
    const response = await ctx.reserve(ctx.student, { ...reservation, end: '13:00' });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('La duración máxima es de 2 horas');
  });
});

describe('GET /api/v1/reservations/mine and permissions', () => {
  const ctx = setup();

  it('lists the reservations of the user with how many are active', async () => {
    await ctx.reserve(ctx.student, reservation);
    const response = await request(ctx.app)
      .get('/api/v1/reservations/mine')
      .set('Authorization', `Bearer ${ctx.student}`);

    expect(response.status).toBe(200);
    expect(response.body.data.active).toBe(2);
    expect(response.body.data.reservations.map((item) => item.spaceName)).toContain(
      'Cubículo C-101',
    );
  });

  it('answers 401 without a session and 403 for the manager role', async () => {
    const manager = await loginAs(ctx.app, 'luis.ramos@itson.edu.mx');

    expect((await request(ctx.app).post('/api/v1/reservations').send(reservation)).status).toBe(
      401,
    );
    expect((await ctx.reserve(manager, reservation)).status).toBe(403);
  });
});
