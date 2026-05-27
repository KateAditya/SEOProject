import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWorkspaceDto {
  @ApiProperty({
    example: 'Main Workspace',
    description: 'Workspace name',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'main-workspace',
    description: 'URL-friendly slug (unique per organization)',
  })
  @IsString()
  slug: string;

  @ApiProperty({
    example: 'Description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
