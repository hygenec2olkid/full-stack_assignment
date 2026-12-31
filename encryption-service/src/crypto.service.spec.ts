import { generateKeyPairSync, publicDecrypt } from 'node:crypto';
import { CryptoService } from './crypto.service';

const newKeys = () =>
  generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });

describe('CryptoService', () => {
  const keys = newKeys();
  const service = new CryptoService(keys.privateKey, keys.publicKey);

  it.each([
    ['empty', ''],
    ['ascii', 'hello world'],
    ['unicode', 'สวัสดี 👋'],
    ['2000 characters', 'ก'.repeat(2000)],
  ])('round-trips %s payload', (_name, payload) => {
    const { data1, data2 } = service.encrypt(payload);
    expect(service.decrypt(data1, data2)).toBe(payload);
  });

  it('puts the AES key in data1, readable with the public key', () => {
    const { data1 } = service.encrypt('hello');
    const aesKey = publicDecrypt(keys.publicKey, Buffer.from(data1, 'base64')).toString();
    expect(aesKey).toMatch(/^[0-9a-f]{64}$/);
  });

  it('uses a new AES key for every call', () => {
    const first = service.encrypt('same');
    const second = service.encrypt('same');
    expect(first.data1).not.toBe(second.data1);
    expect(first.data2).not.toBe(second.data2);
  });

  it('rejects tampered, truncated, mismatched and foreign data', () => {
    const { data1, data2 } = service.encrypt('hello');
    const tampered = Buffer.from(data2, 'base64');
    tampered[tampered.length - 1] ^= 1;
    const otherKeys = newKeys();
    const foreign = new CryptoService(otherKeys.privateKey, otherKeys.publicKey).encrypt('hello');

    expect(() => service.decrypt(data1, tampered.toString('base64'))).toThrow();
    expect(() => service.decrypt(data1, data2.slice(0, 20))).toThrow();
    expect(() => service.decrypt(service.encrypt('x').data1, data2)).toThrow();
    expect(() => service.decrypt(foreign.data1, foreign.data2)).toThrow();
  });
});
