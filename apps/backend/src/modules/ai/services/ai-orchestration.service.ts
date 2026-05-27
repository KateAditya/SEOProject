import { Injectable, Logger } from '@nestjs/common';
import { AIJobRequest, AIJobResponse, AIJobStatus, AIProviderType, ModelSelectionContext } from '@rankforge/ai';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { AIRouterService } from './ai-router.service';

@Injectable()
export class AIOrchestrationService {
  private readonly logger = new Logger(AIOrchestrationService.name);

  constructor(
    private prisma: PrismaService,
    private aiRouter: AIRouterService,
  ) {}

  /**
   * Execute an AI job with intelligent provider selection
   */
  async executeJob(request: AIJobRequest): Promise<AIJobResponse> {
    this.logger.debug(`Executing AI job for workspace: ${request.workspaceId}`, {
      type: request.type,
      isStreaming: request.isStreaming,
    });

    try {
      // 1. Select optimal provider and model
      const modelSelection = await this.aiRouter.selectOptimalModel({
        jobType: request.type,
        estimatedTokens: 1000, // Will be improved with token estimation
        preferredProvider: request.preferredProvider,
        preferredModel: request.preferredModel,
      } as ModelSelectionContext);

      // 2. Create job record in database
      const job = await this.prisma.aIJob.create({
        data: {
          workspaceId: request.workspaceId,
          userId: request.userId,
          providerId: modelSelection.provider,
          modelId: modelSelection.model,
          type: request.type,
          status: request.isStreaming ? AIJobStatus.STREAMING : AIJobStatus.PROCESSING,
          priority: request.priority || 'normal',
          prompt: request.prompt,
          variables: request.variables,
          temperature: request.temperature,
          maxTokens: request.maxTokens,
          topP: request.topP,
          frequencyPenalty: request.frequencyPenalty,
          presencePenalty: request.presencePenalty,
          isStreaming: request.isStreaming || false,
        },
      });

      this.logger.debug(`Job created: ${job.id}`, {
        provider: modelSelection.provider,
        model: modelSelection.model,
      });

      // 3. Queue job for processing (in production, push to BullMQ)
      // const queue = this.bullQueue.getQueue('ai-generation');
      // await queue.add(job.id, { jobId: job.id, priority: request.priority });

      // For now, return job record
      return {
        id: job.id,
        status: AIJobStatus.QUEUED,
        createdAt: job.createdAt,
      };
    } catch (error) {
      this.logger.error('Job execution failed:', error);
      throw error;
    }
  }

  /**
   * Get job status and details
   */
  async getJobStatus(jobId: string): Promise<AIJobResponse> {
    const job = await this.prisma.aIJob.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    return {
      id: job.id,
      status: job.status as AIJobStatus,
      output: job.output || undefined,
      inputTokens: job.inputTokens || undefined,
      outputTokens: job.outputTokens || undefined,
      costUSD: job.costUSD ? parseFloat(job.costUSD.toString()) : undefined,
      createdAt: job.createdAt,
      completedAt: job.completedAt || undefined,
    };
  }

  /**
   * List jobs with filters
   */
  async listJobs(
    workspaceId: string,
    filters?: {
      status?: AIJobStatus;
      provider?: AIProviderType;
      limit?: number;
      offset?: number;
    },
  ): Promise<{ jobs: AIJobResponse[]; total: number }> {
    const where: any = { workspaceId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.provider) {
      where.providerId = filters.provider;
    }

    const [jobs, total] = await Promise.all([
      this.prisma.aIJob.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: filters?.limit || 50,
        skip: filters?.offset || 0,
      }),
      this.prisma.aIJob.count({ where }),
    ]);

    return {
      jobs: jobs.map(job => ({
        id: job.id,
        status: job.status as AIJobStatus,
        output: job.output || undefined,
        inputTokens: job.inputTokens || undefined,
        outputTokens: job.outputTokens || undefined,
        costUSD: job.costUSD ? parseFloat(job.costUSD.toString()) : undefined,
        createdAt: job.createdAt,
        completedAt: job.completedAt || undefined,
      })),
      total,
    };
  }

  /**
   * Retry a failed job with fallback provider
   */
  async retryJob(jobId: string): Promise<AIJobResponse> {
    const job = await this.prisma.aIJob.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    if (job.retryCount >= job.maxRetries) {
      throw new Error(`Max retries exceeded for job: ${jobId}`);
    }

    // Update job with retry attempt
    const updated = await this.prisma.aIJob.update({
      where: { id: jobId },
      data: {
        retryCount: job.retryCount + 1,
        status: AIJobStatus.RETRYING,
      },
    });

    this.logger.debug(`Job retry initiated: ${jobId}`, {
      retryCount: updated.retryCount,
    });

    return {
      id: updated.id,
      status: updated.status as AIJobStatus,
      createdAt: updated.createdAt,
    };
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string): Promise<void> {
    await this.prisma.aIJob.update({
      where: { id: jobId },
      data: {
        status: AIJobStatus.CANCELLED,
      },
    });

    this.logger.debug(`Job cancelled: ${jobId}`);
  }

  /**
   * Log token usage for a job
   */
  async logTokenUsage(
    workspaceId: string,
    jobId: string,
    provider: AIProviderType,
    model: string,
    inputTokens: number,
    outputTokens: number,
    costUSD: number,
  ): Promise<void> {
    await this.prisma.tokenUsageLog.create({
      data: {
        workspaceId,
        jobId,
        provider,
        model,
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        costUSD,
      },
    });

    // Update monthly usage
    const now = new Date();
    const month = new Date(now.getFullYear(), now.getMonth(), 1);

    await this.prisma.aIUsage.upsert({
      where: {
        workspaceId_month: {
          workspaceId,
          month,
        },
      },
      update: {
        totalTokensUsed: { increment: inputTokens + outputTokens },
        totalCostUSD: { increment: costUSD },
      },
      create: {
        workspaceId,
        month,
        totalTokensUsed: inputTokens + outputTokens,
        totalCostUSD: costUSD,
      },
    });

    this.logger.debug(`Token usage logged: ${jobId}`, {
      provider,
      tokens: inputTokens + outputTokens,
      cost: costUSD,
    });
  }

  /**
   * Log AI error
   */
  async logAIError(
    workspaceId: string,
    jobId: string | undefined,
    errorType: string,
    message: string,
    severity: 'info' | 'warning' | 'error' | 'critical' = 'error',
  ): Promise<void> {
    await this.prisma.aIErrorLog.create({
      data: {
        workspaceId,
        jobId,
        errorType,
        errorMessage: message,
        provider: 'unknown',
        severity,
      },
    });

    this.logger.error(`AI error logged: ${errorType}`, {
      jobId,
      message,
      severity,
    });
  }

  /**
   * Get job output
   */
  async getJobOutput(jobId: string): Promise<string | null> {
    const job = await this.prisma.aIJob.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    return job.output;
  }
}
