import { Controller, Post, Get, Delete, Param, Body, UseGuards, HttpCode, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../modules/auth/guards/jwt-auth.guard';
import { PermissionGuard } from '../../../modules/auth/guards/permission.guard';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { AuditsService } from '../services/audits.service';

@ApiTags('Website Audits')
@Controller('api/v1/audits')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AuditsController {
  constructor(private auditService: AuditsService) {}

  @Post()
  @RequirePermission('audit:create')
  @ApiOperation({ summary: 'Create website audit' })
  async createAudit(
    @CurrentWorkspace() workspace: any,
    @CurrentUser() user: any,
    @Body() createAuditDto: any,
  ) {
    return this.auditService.createAudit(workspace.id, user.id, createAuditDto);
  }

  @Get(':id')
  @RequirePermission('audit:read')
  @ApiOperation({ summary: 'Get audit details' })
  async getAudit(@Param('id') auditId: string, @CurrentWorkspace() workspace: any) {
    return this.auditService.getAudit(auditId, workspace.id);
  }

  @Get()
  @RequirePermission('audit:read')
  @ApiOperation({ summary: 'List workspace audits' })
  async listAudits(@CurrentWorkspace() workspace: any) {
    return this.auditService.listAudits(workspace.id);
  }

  @Delete(':id')
  @RequirePermission('audit:delete')
  @HttpCode(204)
  @ApiOperation({ summary: 'Cancel audit' })
  async cancelAudit(@Param('id') auditId: string, @CurrentWorkspace() workspace: any) {
    return this.auditService.cancelAudit(auditId, workspace.id);
  }

  @Get(':id/progress')
  @RequirePermission('audit:read')
  @ApiOperation({ summary: 'Get audit progress' })
  async getProgress(@Param('id') auditId: string, @CurrentWorkspace() workspace: any) {
    const audit = await this.auditService.getAudit(auditId, workspace.id);
    if (!audit.auditProgress) {
      throw new NotFoundException('Audit progress not found');
    }
    return audit.auditProgress;
  }

  @Get(':id/stats')
  @RequirePermission('audit:read')
  @ApiOperation({ summary: 'Get workspace audit statistics' })
  async getStats(@CurrentWorkspace() workspace: any) {
    return this.auditService.getAuditStats(workspace.id);
  }
}
