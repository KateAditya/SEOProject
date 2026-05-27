import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../apps/backend/src/common/prisma/prisma.module';
import { CrawlerQueueProcessor } from './processors/crawler-queue.processor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
  ],
  providers: [CrawlerQueueProcessor],
})
export class CrawlerWorkerModule {}
