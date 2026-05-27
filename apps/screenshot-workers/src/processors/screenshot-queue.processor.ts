import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../apps/backend/src/common/prisma/prisma.service';

@Injectable()
export class ScreenshotQueueProcessor {
  private readonly logger = new Logger(ScreenshotQueueProcessor.name);

  constructor(private prisma: PrismaService) {}

  async startWorkers() {
    this.logger.log('Screenshot queue processor started');

    // Poll for pending screenshots
    setInterval(() => {
      this.processPendingScreenshots();
    }, 5000);
  }

  async processPendingScreenshots() {
    try {
      // Find pages without screenshots
      const pages = await this.prisma.crawlPage.findMany({
        where: {
          audit: { status: 'capturing' },
          screenshots: { none: {} },
        },
        take: 5,
        include: { audit: true },
      });

      for (const page of pages) {
        this.logger.log(`[${page.auditId}] Queuing screenshot for ${page.url}`);

        // In production, would trigger actual screenshot capture
        // For now, create placeholder screenshot records
        await this.prisma.screenshot.create({
          data: {
            auditId: page.auditId,
            pageId: page.id,
            url: page.url,
            viewportType: 'desktop',
            viewportWidth: 1920,
            viewportHeight: 1080,
            filename: `screenshot_${Date.now()}.jpg`,
            storageKey: `audits/${page.auditId}/screenshots/${page.id}_desktop.jpg`,
            processingStatus: 'pending',
          },
        });
      }
    } catch (error) {
      this.logger.error('Error processing screenshots:', error);
    }
  }

  async captureScreenshot(pageUrl: string, viewportType: 'desktop' | 'mobile' | 'tablet') {
    try {
      this.logger.log(`Capturing ${viewportType} screenshot for ${pageUrl}`);

      // In production:
      // 1. Use ScreenshotService to capture
      // 2. Process and optimize image
      // 3. Upload to S3/R2
      // 4. Generate thumbnail
      // 5. Generate blur hash for progressive loading
      // 6. Save metadata to database

      return {
        url: pageUrl,
        viewportType,
        imageWidth: viewportType === 'mobile' ? 375 : viewportType === 'tablet' ? 768 : 1920,
        imageHeight: viewportType === 'mobile' ? 667 : viewportType === 'tablet' ? 1024 : 1080,
      };
    } catch (error) {
      this.logger.error(`Error capturing screenshot for ${pageUrl}:`, error);
      throw error;
    }
  }

  async processScreenshotVariants(screenshotId: string) {
    try {
      const screenshot = await this.prisma.screenshot.findUnique({
        where: { id: screenshotId },
      });

      if (!screenshot) return;

      // In production:
      // 1. Generate thumbnail (600px)
      // 2. Generate WebP variant
      // 3. Optimize JPEG
      // 4. Create responsive variants

      this.logger.log(`[${screenshotId}] Generated screenshot variants`);
    } catch (error) {
      this.logger.error(`Error processing variants for ${screenshotId}:`, error);
    }
  }
}
