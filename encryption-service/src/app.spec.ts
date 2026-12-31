import { generateKeyPairSync } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';
import { CryptoService } from './crypto.service';

describe('API', () => {
  let app: INestApplication;
  const post = (path: string, body: object) => request(app.getHttpServer()).post(path).send(body);
  const failure = (error_code: string) => ({ successful: false, error_code, data: null });

  beforeAll(async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CryptoService)
      .useValue(new CryptoService(privateKey, publicKey))
      .compile();
    app = module.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  it.each(['', 'hello', 'a'.repeat(2000)])('encrypts then decrypts', async (payload) => {
    const encrypted = await post('/get-encrypt-data', { payload }).expect(200);
    expect(encrypted.body).toEqual({
      successful: true,
      error_code: '',
      data: { data1: expect.any(String), data2: expect.any(String) },
    });
    await post('/get-decrypt-data', encrypted.body.data)
      .expect(200)
      .expect({ successful: true, error_code: '', data: { payload } });
  });

  it.each([{}, { payload: null }, { payload: 123 }, { payload: 'a'.repeat(2001) }])(
    'rejects invalid encrypt body',
    (body) => post('/get-encrypt-data', body).expect(400).expect(failure('VALIDATION_ERROR')),
  );

  it.each([{}, { data1: 'a' }, { data2: 'a' }, { data1: 1, data2: 'a' }, { data1: '', data2: 'a' }])(
    'rejects invalid decrypt body',
    (body) => post('/get-decrypt-data', body).expect(400).expect(failure('VALIDATION_ERROR')),
  );

  it('reports data it cannot decrypt', () =>
    post('/get-decrypt-data', { data1: 'abc', data2: 'abc' })
      .expect(400)
      .expect(failure('DECRYPTION_FAILED')));

  it('keeps the response shape for malformed JSON, oversized body and unknown route', async () => {
    await request(app.getHttpServer())
      .post('/get-encrypt-data')
      .type('json')
      .send('{bad')
      .expect(400)
      .expect(failure('BAD_REQUEST'));
    await post('/get-encrypt-data', { payload: 'a'.repeat(200_000) })
      .expect(413)
      .expect(failure('PAYLOAD_TOO_LARGE'));
    await post('/nope', {}).expect(404).expect(failure('NOT_FOUND'));
  });
});
