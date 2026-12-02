const { hashPassword, verifyPassword } = require('../../src/services/password-service');

describe('passwordService', () => {
  it('does not store the plain password and verifies it later', () => {
    const stored = hashPassword('Secreta123');

    expect(stored).not.toContain('Secreta123');
    expect(verifyPassword('Secreta123', stored)).toBe(true);
  });

  it('uses a different salt for every hash', () => {
    expect(hashPassword('Secreta123')).not.toBe(hashPassword('Secreta123'));
  });

  it('rejects a wrong password and a malformed stored value', () => {
    const stored = hashPassword('Secreta123');

    expect(verifyPassword('otra', stored)).toBe(false);
    expect(verifyPassword('Secreta123', 'sin-formato')).toBe(false);
  });
});
