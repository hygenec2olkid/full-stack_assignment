import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class PayloadDto {
  @ApiProperty({ minLength: 0, maxLength: 2000, example: 'hello world' })
  @IsString()
  @MaxLength(2000)
  payload: string;
}

export class EncryptedDataDto {
  @ApiProperty({ description: 'AES key encrypted with the RSA private key (base64)' })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({ description: 'Payload encrypted with the AES key (base64)' })
  @IsString()
  @IsNotEmpty()
  data2: string;
}

export class EncryptResponseDto {
  @ApiProperty()
  successful: boolean;

  @ApiProperty({ description: 'Empty string on success', example: '' })
  error_code: string;

  @ApiProperty({ type: EncryptedDataDto, nullable: true })
  data: EncryptedDataDto | null;
}

export class DecryptResponseDto {
  @ApiProperty()
  successful: boolean;

  @ApiProperty({ description: 'Empty string on success', example: '' })
  error_code: string;

  @ApiProperty({ type: PayloadDto, nullable: true })
  data: PayloadDto | null;
}

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  successful: boolean;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  error_code: string;

  @ApiProperty({ type: 'object', nullable: true, example: null, additionalProperties: false })
  data: null;
}
