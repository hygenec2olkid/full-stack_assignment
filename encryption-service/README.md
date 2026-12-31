# Encryption Service

NestJS API that encrypts and decrypts a payload with AES-256-GCM and RSA.

## Start the service

Requires Node.js 20 or later.

1. Install dependencies

   ```sh
   npm install
   ```

2. Add the RSA key pair. Generate one at https://cryptotools.net/rsagen (2048 bits) and save it as:

   - `keys/private.pem`
   - `keys/public.pem`

   Or generate it locally:

   ```sh
   openssl genrsa -out keys/private.pem 2048
   openssl rsa -in keys/private.pem -pubout -out keys/public.pem
   ```

   Both files are ignored by git. Never commit the private key.

3. Start

   ```sh
   npm start
   ```

The service listens on http://localhost:3000 (set `PORT` to change it).
Swagger is at http://localhost:3000/api-docs.

## Unit tests

```sh
npm test
```

Tests generate their own keys, so `keys/` can be empty.

## API

```sh
curl -X POST localhost:3000/get-encrypt-data \
  -H 'Content-Type: application/json' -d '{"payload":"hello"}'

curl -X POST localhost:3000/get-decrypt-data \
  -H 'Content-Type: application/json' -d '{"data1":"...","data2":"..."}'
```

- `data1`: random AES key (hex string), encrypted with the RSA private key, base64
- `data2`: base64 of IV (12 bytes) + auth tag (16 bytes) + ciphertext

Every response has the shape `{ successful, error_code, data }`. On success `error_code` is `""`.

| HTTP status | `error_code` | Cause |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing, wrong type or too long field |
| 400 | `DECRYPTION_FAILED` | `data1` or `data2` is corrupt or from another key pair |
| other | status name, e.g. `BAD_REQUEST`, `NOT_FOUND` | Malformed JSON, unknown route, etc. |

## Security note

The spec encrypts the AES key with the **private** key, so anyone holding the public key can decrypt
the data. This proves who produced it but does not keep it secret, unless the public key is also
kept private. For confidentiality, encrypt with the public key and decrypt with the private key.
