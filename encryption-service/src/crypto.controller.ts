import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse } from '@nestjs/swagger';
import {
  DecryptResponseDto,
  EncryptedDataDto,
  EncryptResponseDto,
  ErrorResponseDto,
  PayloadDto,
} from './crypto.dto';
import { CryptoService } from './crypto.service';

@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @HttpCode(200)
  @ApiOkResponse({ type: EncryptResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'VALIDATION_ERROR' })
  encrypt(@Body() body: PayloadDto): EncryptResponseDto {
    return { successful: true, error_code: '', data: this.cryptoService.encrypt(body.payload) };
  }

  @Post('get-decrypt-data')
  @HttpCode(200)
  @ApiOkResponse({ type: DecryptResponseDto })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'VALIDATION_ERROR or DECRYPTION_FAILED',
  })
  decrypt(@Body() body: EncryptedDataDto): DecryptResponseDto {
    const payload = this.cryptoService.decrypt(body.data1, body.data2);
    return { successful: true, error_code: '', data: { payload } };
  }
}
