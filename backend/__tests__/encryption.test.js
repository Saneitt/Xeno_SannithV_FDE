const { encrypt, decrypt } = require('../src/db');

describe('Encryption', () => {
  test('should encrypt and decrypt tokens', () => {
    const original = 'shpat_test_token_12345';
    const encrypted = encrypt(original);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  test('should produce different ciphertext for same plaintext', () => {
    const plaintext = 'test_token';
    const enc1 = encrypt(plaintext);
    const enc2 = encrypt(plaintext);
    expect(enc1).not.toBe(enc2); // different IVs
  });
});
