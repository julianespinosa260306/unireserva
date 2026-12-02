const { loadConfig } = require('../../src/config');

describe('config', () => {
  it('does not start without JWT_SECRET outside the tests', () => {
    expect(() => loadConfig({})).toThrow('Falta la variable de entorno JWT_SECRET');
  });

  it('uses JWT_SECRET when it is defined', () => {
    expect(loadConfig({ JWT_SECRET: 'secreto-largo' }).tokenSecret).toBe('secreto-largo');
  });

  it('uses a test secret only when NODE_ENV is test', () => {
    expect(loadConfig({ NODE_ENV: 'test' }).tokenSecret).toBe('unireserva-test-secret');
  });

  it('reads the institutional domains and the bcrypt cost from the environment', () => {
    const config = loadConfig({
      JWT_SECRET: 'x',
      INSTITUTIONAL_DOMAINS: 'Uno.mx, dos.mx',
      BCRYPT_ROUNDS: '12',
    });

    expect(config.institutionalDomains).toEqual(['uno.mx', 'dos.mx']);
    expect(config.bcryptRounds).toBe(12);
  });
});
