import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserPreferencesService } from './user-preferences.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('User Preferences')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/user-preferences')
export class UserPreferencesController {
  constructor(private readonly userPreferencesService: UserPreferencesService) {}

  @Get(':workspaceId')
  @ApiOperation({ summary: 'Get user preferences for workspace' })
  async getPreferences(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.userPreferencesService.getPreferences(userId, workspaceId);
  }

  @Put(':workspaceId')
  @ApiOperation({ summary: 'Update user preferences' })
  async updatePreferences(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
    @Body() updates: any,
  ) {
    return this.userPreferencesService.updatePreferences(
      userId,
      updates,
      workspaceId,
    );
  }

  @Get(':workspaceId/dashboard-config')
  @ApiOperation({ summary: 'Get dashboard configuration' })
  async getDashboardConfig(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.userPreferencesService.getDashboardConfig(userId, workspaceId);
  }

  @Put(':workspaceId/default-workspace')
  @ApiOperation({ summary: 'Set default workspace' })
  async setDefaultWorkspace(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.userPreferencesService.setDefaultWorkspace(userId, workspaceId);
  }
}
