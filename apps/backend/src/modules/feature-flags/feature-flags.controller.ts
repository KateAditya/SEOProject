import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FeatureFlagsService } from './feature-flags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Feature Flags')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/feature-flags')
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) {}

  @Get()
  @ApiOperation({ summary: 'List all feature flags' })
  async findAll() {
    return this.featureFlagsService.findAll();
  }

  @Get(':flagId')
  @ApiOperation({ summary: 'Get feature flag details' })
  async findOne(@Param('flagId') flagId: string) {
    return this.featureFlagsService.findOne(flagId);
  }

  @Post(':flagKey/evaluate')
  @ApiOperation({ summary: 'Evaluate feature flag for user' })
  async evaluateFlag(
    @CurrentUser() userId: string,
    @Param('flagKey') flagKey: string,
    @Body() body?: { workspaceId?: string },
  ) {
    return this.featureFlagsService.evaluateFlag(
      flagKey,
      userId,
      body?.workspaceId,
    );
  }
}
