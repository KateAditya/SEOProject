import {
  Controller,
  Get,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'List all roles' })
  async findAll(@Query('scope') scope?: string) {
    return this.rolesService.findAll(scope);
  }

  @Get(':roleId')
  @ApiOperation({ summary: 'Get role details' })
  async findOne(@Param('roleId') roleId: string) {
    return this.rolesService.findOne(roleId);
  }

  @Get(':roleId/permissions')
  @ApiOperation({ summary: 'Get role permissions' })
  async getPermissions(@Param('roleId') roleId: string) {
    return this.rolesService.getPermissions(roleId);
  }

  @Get(':roleId/members')
  @ApiOperation({ summary: 'Get role members' })
  async getMembers(@Param('roleId') roleId: string) {
    return this.rolesService.getMembers(roleId);
  }
}
