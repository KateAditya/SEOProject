import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Refresh token',
  })
  @IsString()
  @IsUUID()
  refreshToken: string;
}
