import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

export interface CreateAuditDto {
  domain: string;
  url: string;
  crawlMode: 'quick' | 'standard' | 'deep' | 'exhaustive';
  maxPages: number;
  crawlMobileVersion: boolean;
  includeScreenshots: boolean;
}

@Injectable()
export class AuditsService {
  private readonly logger = new Logger(AuditsService.name);

  constructor(private prisma: PrismaService) {}

  async createAudit(workspaceId: string, userId: string, dto: CreateAuditDto) {
    if (!dto.domain || !dto.url) {
      throw new BadRequestException('Domain and URL are required');
    }

    const audit = await this.prisma.websiteAudit.create({
      data: {
        workspaceId,
        userId,
        domain: dto.domain,
        url: dto.url,
        crawlMode: dto.crawlMode || 'standard',
        maxPages: dto.maxPages || 100,
        crawlMobileVersion: dto.crawlMobileVersion || false,
        includeScreenshots: dto.includeScreenshots !== false,
        status: 'queued',
        progress: 0,
      },
      include: {
        user: { select: { id: true, email: true } },
        auditProgress: true,
      },
    });

    // Create audit progress record
    await this.prisma.auditProgress.create({
      data: {
        auditId: audit.id,
        currentPhase: 'crawling',
        phaseProgress: 0,
        overallProgress: 0,
      },
    });

    this.logger.log(`[${audit.id}] Audit created for ${dto.domain}`);
    return audit;
  }

  async getAudit(auditId: string, workspaceId: string) {
    const audit = await this.prisma.websiteAudit.findUnique({
      where: { id: auditId },
      include: {
        user: { select: { id: true, email: true, name: true } },
        auditProgress: true,
        pages: { take: 10, orderBy: { crawledAt: 'desc' } },
        screenshots: { take: 5 },
        auditEvents: { take: 10, orderBy: { occurredAt: 'desc' } },
      },
    });

    if (!audit || audit.workspaceId !== workspaceId) {
      throw new NotFoundException('Audit not found');
    }

    return audit;
  }

  async listAudits(workspaceId: string, skip = 0, take = 20) {
    const [audits, total] = await Promise.all([
      this.prisma.websiteAudit.findMany({
        where: { workspaceId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { email: true } },
          auditProgress: true,
        },
      }),
      this.prisma.websiteAudit.count({ where: { workspaceId } }),
    ]);

    return { audits, total, skip, take };
  }

  async updateAuditStatus(auditId: string, status: string, progress: number) {
    return this.prisma.websiteAudit.update({
      where: { id: auditId },
      data: { status, progress },
    });
  }

  async updateAuditProgress(auditId: string, updates: Partial<Prisma.AuditProgressUpdateInput>) {
    return this.prisma.auditProgress.update({
      where: { auditId },
      data: updates,
    });
  }

  async addAuditEvent(auditId: string, eventType: string, message?: string, metadata?: any) {
    return this.prisma.auditEvent.create({
      data: {
        auditId,
        eventType,
        message,
        metadata,
      },
    });
  }

  async addCrawlPage(auditId: string, sessionId: string, pageData: any) {
    return this.prisma.crawlPage.create({
      data: {
        auditId,
        sessionId,
        url: pageData.url,
        title: pageData.title,
        metaDescription: pageData.metaDescription,
        statusCode: pageData.statusCode,
        contentType: pageData.contentType,
        contentLength: pageData.contentLength,
        canonicalUrl: pageData.canonicalUrl,
        noindex: pageData.noindex,
        nofollow: pageData.nofollow,
        h1Count: pageData.h1Count,
        h2Count: pageData.h2Count,
        headings: pageData.headings,
        schemaData: pageData.schemaData,
        openGraphData: pageData.openGraphData,
        twitterCardData: pageData.twitterCardData,
        imageCount: pageData.images?.length || 0,
        imageData: pageData.images,
        internalLinks: pageData.internalLinks?.length || 0,
        externalLinks: pageData.externalLinks?.length || 0,
        hreflangs: pageData.hreflangs,
      },
    });
  }

  async cancelAudit(auditId: string, workspaceId: string) {
    const audit = await this.getAudit(auditId, workspaceId);

    if (audit.status === 'completed' || audit.status === 'failed' || audit.status === 'cancelled') {
      throw new BadRequestException(`Cannot cancel audit with status: ${audit.status}`);
    }

    return this.prisma.websiteAudit.update({
      where: { id: auditId },
      data: { status: 'cancelled' },
    });
  }

  async completeAudit(auditId: string) {
    return this.prisma.websiteAudit.update({
      where: { id: auditId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
    });
  }

  async failAudit(auditId: string, error: string) {
    return this.prisma.websiteAudit.update({
      where: { id: auditId },
      data: {
        status: 'failed',
        error,
        completedAt: new Date(),
      },
    });
  }

  async getAuditStats(workspaceId: string) {
    const [total, active, completed, failed] = await Promise.all([
      this.prisma.websiteAudit.count({ where: { workspaceId } }),
      this.prisma.websiteAudit.count({
        where: { workspaceId, status: { in: ['queued', 'initializing', 'crawling', 'capturing', 'processing', 'analyzing'] } },
      }),
      this.prisma.websiteAudit.count({ where: { workspaceId, status: 'completed' } }),
      this.prisma.websiteAudit.count({ where: { workspaceId, status: 'failed' } }),
    ]);

    return { total, active, completed, failed };
  }
}
