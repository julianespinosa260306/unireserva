const { createToken, verifyToken } = require('../../src/services/token-service');
const config = require('../../src/config');
const { errorOf } = require('../helpers');

const user = { id: 1, role: 'estudiante', name: 'Ana López' };

describe('tokenService', () => {
  it('signs and verifies a token with the user data', () => {
    const payload = verifyToken(createToken(user, 1000), 1001);

    expect(payload).toMatchObject({ sub: 1, role: 'estudiante', name: 'Ana López' });
    expect(payload.exp).toBe(1000 + config.tokenTtlSeconds);
  });

  it('rejects an expired token', () => {
    const token = createToken(user, 1000);
    const error = errorOf(() => verifyToken(token, 1000 + config.tokenTtlSeconds));

    expect(error).toMatchObject({ status: 401 });
  });

  it('rejects a token whose content was modified', () => {
    const [header, , signature] = createToken(user).split('.');
    const tampered = { ...user, role: 'encargado' };
    const forged = Buffer.from(JSON.stringify(tampered)).toString('base64url');

    const error = errorOf(() => verifyToken(`${header}.${forged}.${signature}`));

    expect(error).toMatchObject({ status: 401 });
  });

  it('rejects a value that is not a token', () => {
    expect(errorOf(() => verifyToken('no-es-un-token'))).toMatchObject({ status: 401 });
  });
});
