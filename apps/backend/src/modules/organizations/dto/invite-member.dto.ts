import { IsString, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteMemberDto {
  @ApiProperty({
    example: 'user-id-uuid',
    description: 'User ID to invite',
  })
  @IsString()
  @IsUUID()
  userId: string;

  @ApiProperty({
    example: 'admin',
    description: 'Role: owner, admin, member',
    required: false,
  })
  @IsOptional()
  @IsString()
  role?: string;
}
