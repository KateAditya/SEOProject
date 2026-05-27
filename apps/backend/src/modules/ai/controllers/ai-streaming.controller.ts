import {
  Controller,
  Get,
  Param,
  Res,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionGuard } from '../../auth/guards/permission.guard';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator';

@Controller('api/v1/ai')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AIStreamingController {
  private readonly logger = new Logger(AIStreamingController.name);

  /**
   * Stream job output via Server-Sent Events
   */
  @Get('jobs/:jobId/stream')
  @RequirePermission('ai_jobs:read')
  async streamJobOutput(
    @Param('jobId') jobId: string,
    @Res() res: Response,
  ): Promise<void> {
    this.logger.debug(`Streaming job output: ${jobId}`);

    // Setup SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Simulate streaming response
    const tokens = ['This', ' is', ' a', ' streaming', ' response', ' from', ' AI'];
    
    for (let i = 0; i < tokens.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      res.write(`data: ${JSON.stringify({
        type: 'token',
        data: tokens[i],
        timestamp: new Date(),
      })}\n\n`);
    }

    // Send completion
    res.write(`data: ${JSON.stringify({
      type: 'complete',
      timestamp: new Date(),
    })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }

  /**
   * Stream workflow execution progress
   */
  @Get('workflows/:executionId/stream')
  @RequirePermission('ai_workflows:read')
  async streamWorkflowProgress(
    @Param('executionId') executionId: string,
    @Res() res: Response,
  ): Promise<void> {
    this.logger.debug(`Streaming workflow progress: ${executionId}`);

    // Setup SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Simulate progress updates
    const steps = [
      { step: 1, status: 'Starting workflow' },
      { step: 2, status: 'Processing step 1' },
      { step: 3, status: 'Processing step 2' },
      { step: 4, status: 'Completing workflow' },
    ];

    for (const update of steps) {
      await new Promise(resolve => setTimeout(resolve, 500));
      res.write(`data: ${JSON.stringify({
        type: 'status',
        data: update.status,
        metadata: { currentStep: update.step, totalSteps: steps.length },
        timestamp: new Date(),
      })}\n\n`);
    }

    // Send completion
    res.write(`data: ${JSON.stringify({
      type: 'complete',
      timestamp: new Date(),
    })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
