import {
  createCipheriv,
  createDecipheriv,
  createPrivateKey,
  createPublicKey,
  KeyObject,
  privateEncrypt,
  publicDecrypt,
  randomBytes,
} from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import { EncryptedDataDto } from './crypto.dto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

export class CryptoService {
  private readonly privateKey: KeyObject;
  private readonly publicKey: KeyObject;

  constructor(privateKeyPem: string, publicKeyPem: string) {
    this.privateKey = createPrivateKey(privateKeyPem);
    this.publicKey = createPublicKey(publicKeyPem);
  }

  /** data2 is base64(iv + auth tag + ciphertext). */
  encrypt(payload: string): EncryptedDataDto {
    const aesKey = randomBytes(32).toString('hex');
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, Buffer.from(aesKey, 'hex'), iv);
    const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);

    return {
      data1: privateEncrypt(this.privateKey, Buffer.from(aesKey)).toString('base64'),
      data2: Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64'),
    };
  }

  decrypt(data1: string, data2: string): string {
    try {
      const aesKey = publicDecrypt(this.publicKey, Buffer.from(data1, 'base64')).toString();
      const data = Buffer.from(data2, 'base64');
      const decipher = createDecipheriv(
        ALGORITHM,
        Buffer.from(aesKey, 'hex'),
        data.subarray(0, IV_LENGTH),
        { authTagLength: TAG_LENGTH },
      );
      decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
      return decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH), undefined, 'utf8') + decipher.final('utf8');
    } catch {
      // One code for every failure, so callers cannot probe which step rejected the input.
      throw new BadRequestException({ error_code: 'DECRYPTION_FAILED' });
    }
  }
}
