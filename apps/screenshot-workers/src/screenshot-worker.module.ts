import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../apps/backend/src/common/prisma/prisma.module';
import { ScreenshotQueueProcessor } from './processors/screenshot-queue.processor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
  ],
  providers: [ScreenshotQueueProcessor],
})
export class ScreenshotWorkerModule {}
