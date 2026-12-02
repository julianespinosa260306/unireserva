const request = require('supertest');
const { EMAILS, buildApp, bearer, loginAs } = require('../helpers');

const SPACES_URL = '/api/v1/spaces';
const newSpace = { name: 'Cubículo C-120', type: 'Cubículo', capacity: 4, equipment: 'Pizarrón' };

let app;
let managerToken;
let studentToken;

beforeEach(async () => {
  app = await buildApp();
  managerToken = await loginAs(app, EMAILS.manager);
  studentToken = await loginAs(app, EMAILS.student);
});

const spaceUrl = (id) => `${SPACES_URL}/${id}`;
const post = (token, body) => request(app).post(SPACES_URL).set(bearer(token)).send(body);
const put = (token, id, body) => request(app).put(spaceUrl(id)).set(bearer(token)).send(body);

describe('Catalog access (HU-06)', () => {
  it('answers 401 without a session or with an invalid token', async () => {
    expect((await request(app).get(SPACES_URL)).status).toBe(401);
    expect((await request(app).get(SPACES_URL).set(bearer('falso'))).status).toBe(401);
  });

  it('lists the 10 seed spaces for any authenticated user', async () => {
    const response = await request(app).get(SPACES_URL).set(bearer(studentToken));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(10);
  });

  it('answers 403 when a student tries to register a space', async () => {
    expect((await post(studentToken, newSpace)).status).toBe(403);
  });
});

describe('POST and PUT /api/v1/spaces (HU-06)', () => {
  it('CA-06.1 answers 201 and the new space appears in the catalog', async () => {
    const response = await post(managerToken, newSpace);
    const catalog = await request(app).get(SPACES_URL).set(bearer(managerToken));

    expect(response.status).toBe(201);
    expect(catalog.body.data.map((space) => space.name)).toContain('Cubículo C-120');
  });

  it('CA-06.2 answers 409 with "Ya existe un espacio con ese nombre"', async () => {
    const response = await post(managerToken, { ...newSpace, name: 'Cubículo C-101' });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('Ya existe un espacio con ese nombre');
  });

  it('CA-06.3 answers 400 with the empty fields', async () => {
    const response = await post(managerToken, { ...newSpace, name: '', type: '' });

    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual(['name', 'type']);
  });

  it('CA-06.4 updates an existing space and answers 404 for an unknown one', async () => {
    const updated = await put(managerToken, 2, { ...newSpace, name: 'Cubículo C-104' });

    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({ id: 2, capacity: 4 });
    expect((await put(managerToken, 99, newSpace)).status).toBe(404);
    expect((await put(managerToken, 'abc', newSpace)).status).toBe(404);
  });
});
