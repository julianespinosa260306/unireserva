const { login, isInstitutionalEmail, MESSAGES } = require('../../src/services/auth-service');
const { verifyToken } = require('../../src/services/token-service');
const { EMAILS, DEMO_PASSWORD, buildMemoryStore, rejectionOf } = require('../helpers');

const store = buildMemoryStore('2026-12-02');
const attempt = (email, password) => rejectionOf(() => login(store, { email, password }));
const wrongCredentials = { status: 401, message: MESSAGES.credentials };

describe('authService.login (HU-01)', () => {
  it('CA-01.1 returns a valid token and the public user data', async () => {
    const result = await login(store, { email: EMAILS.student, password: DEMO_PASSWORD });

    expect(result.user).toMatchObject({ name: 'Ana López', role: 'estudiante' });
    expect(result.user.passwordHash).toBeUndefined();
    expect(verifyToken(result.token).role).toBe('estudiante');
  });

  it('accepts the email with uppercase letters and surrounding spaces', async () => {
    const email = '  Ana.Lopez@Potros.ITSON.edu.mx ';
    const result = await login(store, { email, password: DEMO_PASSWORD });

    expect(result.user.email).toBe(EMAILS.student);
  });

  it('CA-01.2 rejects a wrong password with "Credenciales incorrectas"', async () => {
    expect(await attempt(EMAILS.student, 'incorrecta')).toMatchObject(wrongCredentials);
  });

  it('CA-01.2 uses the same message for an account that does not exist', async () => {
    expect(await attempt('nadie@potros.itson.edu.mx', DEMO_PASSWORD)).toMatchObject(
      wrongCredentials,
    );
  });

  it('CA-01.3 rejects an email outside the institutional domain', async () => {
    const error = await attempt('ana.lopez@gmail.com', DEMO_PASSWORD);

    expect(error).toMatchObject({ status: 400, message: MESSAGES.domain });
    expect(error.details.fields).toEqual(['email']);
  });

  it('asks for the email and the password when one is missing', async () => {
    expect(await attempt(EMAILS.student, '')).toMatchObject({
      status: 400,
      message: MESSAGES.missing,
    });
  });
});

describe('authService.isInstitutionalEmail', () => {
  it('accepts the student and staff domains', () => {
    expect(isInstitutionalEmail(EMAILS.student)).toBe(true);
    expect(isInstitutionalEmail(EMAILS.manager)).toBe(true);
  });

  it('rejects other domains and values without a domain', () => {
    expect(isInstitutionalEmail('alguien@itson.edu.mx.com')).toBe(false);
    expect(isInstitutionalEmail('sin-arroba')).toBe(false);
  });
});
