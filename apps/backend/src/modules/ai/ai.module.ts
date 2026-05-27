import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { AIRouterService } from './services/ai-router.service';
import { AIOrchestrationService } from './services/ai-orchestration.service';
import { AIJobsController } from './controllers/ai-jobs.controller';
import { AIWorkflowsController } from './controllers/ai-workflows.controller';
import { AIStreamingController } from './controllers/ai-streaming.controller';

@Module({
  imports: [PrismaModule],
  providers: [
    AIRouterService,
    AIOrchestrationService,
  ],
  controllers: [
    AIJobsController,
    AIWorkflowsController,
    AIStreamingController,
  ],
  exports: [
    AIRouterService,
    AIOrchestrationService,
  ],
})
export class AIModule {}
