import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CrawlerWorkerModule } from './crawler-worker.module';

const logger = new Logger('CrawlerWorker');

async function bootstrap() {
  logger.log('Starting Crawler Worker...');

  const app = await NestFactory.createApplicationContext(CrawlerWorkerModule);

  const crawlerQueueProcessor = app.get('CrawlerQueueProcessor');
  await crawlerQueueProcessor.startWorkers();

  logger.log('Crawler Worker initialized and listening for jobs');
}

bootstrap().catch((error) => {
  logger.error('Failed to start Crawler Worker:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.log('SIGTERM received, shutting down...');
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.log('SIGINT received, shutting down...');
  process.exit(0);
});
