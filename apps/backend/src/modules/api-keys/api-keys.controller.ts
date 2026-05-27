import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ApiKeysService } from './api-keys.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('API Keys')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate new API key' })
  async create(
    @CurrentUser() userId: string,
    @Body() body: { name: string; workspaceId: string },
  ) {
    return this.apiKeysService.create(userId, body.workspaceId, body.name);
  }

  @Get()
  @ApiOperation({ summary: 'List user API keys' })
  async findAll(@CurrentUser() userId: string) {
    return this.apiKeysService.findAll(userId);
  }

  @Delete(':apiKeyId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke API key' })
  async revoke(
    @CurrentUser() userId: string,
    @Param('apiKeyId') apiKeyId: string,
  ) {
    return this.apiKeysService.revoke(userId, apiKeyId);
  }
}
