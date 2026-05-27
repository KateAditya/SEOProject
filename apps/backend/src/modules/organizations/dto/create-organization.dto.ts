import { IsString, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationDto {
  @ApiProperty({
    example: 'My Organization',
    description: 'Organization name',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'my-organization',
    description: 'URL-friendly slug (unique)',
  })
  @IsString()
  slug: string;

  @ApiProperty({
    example: 'Organization description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'https://example.com',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  website?: string;
}
