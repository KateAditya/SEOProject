import { Controller, Get, Param, Res, UseGuards, NotFoundException, BadRequestException } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../apps/backend/src/modules/auth/guards/jwt-auth.guard';
import { CurrentWorkspace } from '../../../apps/backend/src/common/decorators/current-workspace.decorator';
import { CurrentUser } from '../../../apps/backend/src/common/decorators/current-user.decorator';
import { PrismaService } from '../../../apps/backend/src/common/prisma/prisma.service';
import { AuditEngineService } from '../../../libs/audit-engine/src/audit-engine.service';

@ApiTags('Audit Streaming')
@Controller('api/v1/audits')
@UseGuards(JwtAuthGuard)
export class AuditStreamController {
  constructor(
    private prisma: PrismaService,
    private auditEngine: AuditEngineService,
  ) {}

  @Get(':id/stream')
  @ApiOperation({ summary: 'Stream audit progress (SSE)' })
  async streamAuditProgress(
    @Param('id') auditId: string,
    @Res() res: Response,
    @CurrentWorkspace() workspace: any,
  ) {
    // Verify audit exists and belongs to workspace
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
    });

    if (!audit || audit.workspaceId !== workspace.id) {
      throw new NotFoundException('Audit not found');
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Get or create audit engine state
    let state = this.auditEngine.getAuditState(auditId);
    if (!state) {
      state = this.auditEngine.initializeAudit(auditId);
    }

    // Send initial state
    res.write(`data: ${JSON.stringify({ type: 'audit_state', data: this.auditEngine.getAuditProgress(auditId) })}\n\n`);

    // Set up listeners
    const eventHandler = (event: any) => {
      res.write(`data: ${JSON.stringify({ type: event.eventType, data: event.data })}\n\n`);
    };

    const eventTypes = [
      'phase-started',
      'phase-progress',
      'phase-completed',
      'metrics-updated',
      'current-url-changed',
      'audit-completed',
      'audit-failed',
      'audit-cancelled',
    ];

    for (const eventType of eventTypes) {
      this.auditEngine.onAuditEvent(auditId, eventType, eventHandler);
    }

    // Keep connection alive with heartbeat
    const heartbeat = setInterval(() => {
      res.write(`: heartbeat at ${new Date().toISOString()}\n\n`);
    }, 15000);

    // Handle client disconnect
    res.on('close', () => {
      clearInterval(heartbeat);
      this.auditEngine.getAuditState(auditId);
    });

    res.on('error', () => {
      clearInterval(heartbeat);
    });
  }

  @Get(':id/events')
  @ApiOperation({ summary: 'Get audit events' })
  async getAuditEvents(
    @Param('id') auditId: string,
    @CurrentWorkspace() workspace: any,
  ) {
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
      include: {
        auditEvents: {
          orderBy: { occurredAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!audit || audit.workspaceId !== workspace.id) {
      throw new NotFoundException('Audit not found');
    }

    return audit.auditEvents;
  }

  @Get(':id/pages')
  @ApiOperation({ summary: 'Get crawled pages' })
  async getCrawledPages(
    @Param('id') auditId: string,
    @CurrentWorkspace() workspace: any,
  ) {
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
    });

    if (!audit || audit.workspaceId !== workspace.id) {
      throw new NotFoundException('Audit not found');
    }

    const pages = await this.prisma.crawlPage.findMany({
      where: { auditId },
      orderBy: { crawledAt: 'desc' },
      take: 100,
    });

    return pages;
  }

  @Get(':id/screenshots')
  @ApiOperation({ summary: 'Get audit screenshots' })
  async getScreenshots(
    @Param('id') auditId: string,
    @CurrentWorkspace() workspace: any,
  ) {
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
    });

    if (!audit || audit.workspaceId !== workspace.id) {
      throw new NotFoundException('Audit not found');
    }

    const screenshots = await this.prisma.screenshot.findMany({
      where: { auditId },
      include: { variants: true },
      orderBy: { createdAt: 'desc' },
    });

    return screenshots;
  }

  @Get(':id/issues')
  @ApiOperation({ summary: 'Get detected visual issues' })
  async getVisualIssues(
    @Param('id') auditId: string,
    @CurrentWorkspace() workspace: any,
  ) {
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
    });

    if (!audit || audit.workspaceId !== workspace.id) {
      throw new NotFoundException('Audit not found');
    }

    const issues = await this.prisma.visualIssue.findMany({
      where: { auditId },
      orderBy: { detectedAt: 'desc' },
    });

    return issues;
  }
}
