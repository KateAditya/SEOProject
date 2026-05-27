import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { UpdateWorkspaceQuotasDto } from './dto/update-workspace-quotas.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../common/decorators/current-workspace.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';

@ApiTags('Workspaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new workspace in organization' })
  async create(
    @CurrentUser() userId: string,
    @Body() createWorkspaceDto: CreateWorkspaceDto,
  ) {
    return this.workspacesService.create(userId, createWorkspaceDto);
  }

  @Get()
  @ApiOperation({ summary: 'List workspaces for current user' })
  async findAll(@CurrentUser() userId: string) {
    return this.workspacesService.findUserWorkspaces(userId);
  }

  @Get(':workspaceId')
  @ApiOperation({ summary: 'Get workspace details' })
  async findOne(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.workspacesService.findOne(userId, workspaceId);
  }

  @Put(':workspaceId')
  @RequirePermission('workspace:update')
  @ApiOperation({ summary: 'Update workspace' })
  async update(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ) {
    return this.workspacesService.update(userId, workspaceId, updateWorkspaceDto);
  }

  @Delete(':workspaceId')
  @RequirePermission('workspace:delete')
  @ApiOperation({ summary: 'Delete workspace' })
  async remove(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.workspacesService.delete(userId, workspaceId);
  }

  @Get(':workspaceId/members')
  @ApiOperation({ summary: 'Get workspace members' })
  async getMembers(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.workspacesService.getMembers(userId, workspaceId);
  }

  @Post(':workspaceId/invite')
  @RequirePermission('workspace:invite_members')
  @ApiOperation({ summary: 'Invite user to workspace' })
  async inviteMember(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { email: string; roleId: string },
  ) {
    return this.workspacesService.inviteMember(userId, workspaceId, body.email, body.roleId);
  }

  @Put(':workspaceId/members/:memberId')
  @RequirePermission('workspace:manage_members')
  @ApiOperation({ summary: 'Update workspace member role' })
  async updateMember(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Body() body: { roleId: string },
  ) {
    return this.workspacesService.updateMember(userId, workspaceId, memberId, body.roleId);
  }

  @Get(':workspaceId/quotas')
  @ApiOperation({ summary: 'Get AI usage quotas' })
  async getQuotas(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.workspacesService.getQuotas(userId, workspaceId);
  }

  @Put(':workspaceId/quotas')
  @RequirePermission('workspace:manage_quotas')
  @ApiOperation({ summary: 'Update AI usage quotas' })
  async updateQuotas(
    @CurrentUser() userId: string,
    @Param('workspaceId') workspaceId: string,
    @Body() updateQuotasDto: UpdateWorkspaceQuotasDto,
  ) {
    return this.workspacesService.updateQuotas(userId, workspaceId, updateQuotasDto);
  }
}
