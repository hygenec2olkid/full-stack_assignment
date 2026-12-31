import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BadRequestException, Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { CryptoController } from './crypto.controller';
import { CryptoService } from './crypto.service';
import { ErrorFilter } from './error.filter';

const readKey = (file: string) => readFileSync(join(__dirname, '..', 'keys', file), 'utf8');

@Module({
  controllers: [CryptoController],
  providers: [
    {
      provide: CryptoService,
      useFactory: () => new CryptoService(readKey('private.pem'), readKey('public.pem')),
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        exceptionFactory: () => new BadRequestException({ error_code: 'VALIDATION_ERROR' }),
      }),
    },
    { provide: APP_FILTER, useClass: ErrorFilter },
  ],
})
export class AppModule {}
