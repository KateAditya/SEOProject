import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionGuard } from '../../auth/guards/permission.guard';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { AIOrchestrationService } from '../services/ai-orchestration.service';
import { AIJobRequest, AIJobResponse, AIJobType, AIJobStatus, AIJobPriority } from '@rankforge/ai';

@Controller('api/v1/ai/jobs')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AIJobsController {
  private readonly logger = new Logger(AIJobsController.name);

  constructor(private aiOrchestrationService: AIOrchestrationService) {}

  /**
   * Create and queue an AI job
   */
  @Post()
  @RequirePermission('ai_jobs:create')
  async createJob(
    @Body() dto: any,
    @CurrentUser() user: any,
    @CurrentWorkspace() workspace: any,
  ): Promise<AIJobResponse> {
    this.logger.debug(`Creating AI job for workspace: ${workspace.id}`);

    const request: AIJobRequest = {
      workspaceId: workspace.id,
      userId: user.id,
      type: dto.type || AIJobType.TEXT_GENERATION,
      prompt: dto.prompt,
      variables: dto.variables,
      temperature: dto.temperature,
      maxTokens: dto.maxTokens,
      topP: dto.topP,
      frequencyPenalty: dto.frequencyPenalty,
      presencePenalty: dto.presencePenalty,
      isStreaming: dto.isStreaming || false,
      priority: dto.priority || AIJobPriority.NORMAL,
      preferredProvider: dto.preferredProvider,
      preferredModel: dto.preferredModel,
    };

    return this.aiOrchestrationService.executeJob(request);
  }

  /**
   * List jobs
   */
  @Get()
  @RequirePermission('ai_jobs:read')
  async listJobs(
    @Query('status') status?: AIJobStatus,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @CurrentWorkspace() workspace?: any,
  ): Promise<any> {
    return this.aiOrchestrationService.listJobs(workspace.id, {
      status,
      limit,
      offset,
    });
  }

  /**
   * Get job status
   */
  @Get(':jobId')
  @RequirePermission('ai_jobs:read')
  async getJobStatus(@Param('jobId') jobId: string): Promise<AIJobResponse> {
    return this.aiOrchestrationService.getJobStatus(jobId);
  }

  /**
   * Get job output
   */
  @Get(':jobId/output')
  @RequirePermission('ai_jobs:read')
  async getJobOutput(@Param('jobId') jobId: string): Promise<{ output: string | null }> {
    const output = await this.aiOrchestrationService.getJobOutput(jobId);
    return { output };
  }

  /**
   * Retry failed job
   */
  @Post(':jobId/retry')
  @RequirePermission('ai_jobs:write')
  async retryJob(@Param('jobId') jobId: string): Promise<AIJobResponse> {
    return this.aiOrchestrationService.retryJob(jobId);
  }

  /**
   * Cancel job
   */
  @Delete(':jobId')
  @RequirePermission('ai_jobs:write')
  async cancelJob(@Param('jobId') jobId: string): Promise<{ success: boolean }> {
    await this.aiOrchestrationService.cancelJob(jobId);
    return { success: true };
  }
}
