const {
  hashPassword,
  hashPasswordSync,
  verifyPassword,
} = require('../../src/services/password-service');

describe('passwordService', () => {
  it('stores a bcrypt hash, never the plain password, and verifies it later', async () => {
    const stored = await hashPassword('Secreta123');

    expect(stored).toMatch(/^\$2b\$\d{2}\$/);
    expect(stored).not.toContain('Secreta123');
    expect(await verifyPassword('Secreta123', stored)).toBe(true);
  });

  it('uses a different salt for every hash', async () => {
    expect(await hashPassword('Secreta123')).not.toBe(await hashPassword('Secreta123'));
  });

  it('rejects a wrong password and a malformed stored value', async () => {
    const stored = hashPasswordSync('Secreta123');

    expect(await verifyPassword('otra', stored)).toBe(false);
    expect(await verifyPassword('Secreta123', 'sin-formato')).toBe(false);
    expect(await verifyPassword('Secreta123', undefined)).toBe(false);
  });

  it('UR-44 does not block the event loop while it compares', async () => {
    const stored = hashPasswordSync('Secreta123');
    const order = [];
    const timer = new Promise((resolve) => {
      setImmediate(() => {
        order.push('otra petición');
        resolve();
      });
    });
    const check = verifyPassword('Secreta123', stored).then(() => order.push('bcrypt'));

    await Promise.all([timer, check]);
    expect(order).toEqual(['otra petición', 'bcrypt']);
  });
});
