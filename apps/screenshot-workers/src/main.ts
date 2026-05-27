import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ScreenshotWorkerModule } from './screenshot-worker.module';

const logger = new Logger('ScreenshotWorker');

async function bootstrap() {
  logger.log('Starting Screenshot Worker...');

  const app = await NestFactory.createApplicationContext(ScreenshotWorkerModule);

  const screenshotQueueProcessor = app.get('ScreenshotQueueProcessor');
  await screenshotQueueProcessor.startWorkers();

  logger.log('Screenshot Worker initialized and listening for jobs');
}

bootstrap().catch((error) => {
  logger.error('Failed to start Screenshot Worker:', error);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.log('SIGTERM received, shutting down...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.log('SIGINT received, shutting down...');
  process.exit(0);
});
