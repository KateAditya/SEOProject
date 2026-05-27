import { Injectable, Logger } from '@nestjs/common';
import { chromium, Browser, BrowserContext, Page } from 'playwright';

export interface ScreenshotOptions {
  url: string;
  viewportType: 'desktop' | 'mobile' | 'tablet';
  renderMode: 'light' | 'dark';
  waitStrategy: 'networkidle' | 'load' | 'domcontentloaded';
  captureThumbnail?: boolean;
  timeout?: number;
}

export interface ScreenshotResult {
  url: string;
  viewportType: string;
  viewportWidth: number;
  viewportHeight: number;
  renderTimeMs: number;
  imageWidth?: number;
  imageHeight?: number;
  buffer: Buffer;
  thumbnailBuffer?: Buffer;
  blurHash?: string;
}

@Injectable()
export class ScreenshotService {
  private readonly logger = new Logger(ScreenshotService.name);
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;

  private readonly viewportSizes = {
    desktop: { width: 1920, height: 1080 },
    mobile: { width: 375, height: 667 },
    tablet: { width: 768, height: 1024 },
  };

  async initializeBrowser(headless = true) {
    try {
      this.browser = await chromium.launch({ headless });
      this.context = await this.browser.createContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 RankForgeBot/1.0',
      });
      this.logger.log('Screenshot browser initialized');
    } catch (error) {
      this.logger.error('Failed to initialize screenshot browser', error);
      throw error;
    }
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.context = null;
      this.logger.log('Screenshot browser closed');
    }
  }

  async captureScreenshot(options: ScreenshotOptions): Promise<ScreenshotResult> {
    if (!this.context) {
      throw new Error('Browser not initialized');
    }

    const page = await this.context.newPage();

    try {
      const viewport = this.viewportSizes[options.viewportType] || this.viewportSizes.desktop;
      await page.setViewportSize(viewport);

      // Handle dark mode
      if (options.renderMode === 'dark') {
        await page.emulateMedia({ colorScheme: 'dark' });
      }

      const startTime = Date.now();

      // Navigate with wait strategy
      await page.goto(options.url, {
        waitUntil: options.waitStrategy || 'networkidle',
        timeout: options.timeout || 30000,
      });

      // Wait for lazy-loaded content
      await page.evaluate(() => {
        return new Promise<void>((resolve) => {
          let checkCount = 0;
          const maxChecks = 30; // 3 seconds with 100ms intervals

          const checkImages = setInterval(() => {
            const images = document.querySelectorAll('img');
            let allLoaded = true;

            for (const img of images) {
              if (!img.complete) {
                allLoaded = false;
                break;
              }
            }

            checkCount++;
            if (allLoaded || checkCount >= maxChecks) {
              clearInterval(checkImages);
              resolve();
            }
          }, 100);
        });
      });

      const renderTime = Date.now() - startTime;

      // Capture full page screenshot
      const screenshotBuffer = await page.screenshot({
        fullPage: true,
        type: 'jpeg',
        quality: 90,
      });

      let thumbnailBuffer: Buffer | undefined;
      if (options.captureThumbnail) {
        // Capture thumbnail (600px width)
        const thumbnailPage = await this.context.newPage();
        await thumbnailPage.setViewportSize({ width: 600, height: 400 });
        await thumbnailPage.goto(options.url, { waitUntil: 'networkidle', timeout: 30000 });
        thumbnailBuffer = await thumbnailPage.screenshot({
          type: 'jpeg',
          quality: 80,
        });
        await thumbnailPage.close();
      }

      // Get image dimensions
      const dimensions = await page.evaluate(() => {
        return {
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
        };
      });

      return {
        url: options.url,
        viewportType: options.viewportType,
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
        renderTimeMs: renderTime,
        imageWidth: dimensions.width,
        imageHeight: dimensions.height,
        buffer: screenshotBuffer,
        thumbnailBuffer,
      };
    } catch (error) {
      this.logger.error(`Failed to capture screenshot for ${options.url}:`, error);
      throw error;
    } finally {
      await page.close();
    }
  }

  async captureViewports(url: string, viewportTypes: Array<'desktop' | 'mobile' | 'tablet'> = ['desktop']) {
    await this.initializeBrowser();

    const screenshots: ScreenshotResult[] = [];

    try {
      for (const viewportType of viewportTypes) {
        const screenshot = await this.captureScreenshot({
          url,
          viewportType,
          renderMode: 'light',
          waitStrategy: 'networkidle',
          captureThumbnail: true,
        });
        screenshots.push(screenshot);
      }
    } finally {
      await this.closeBrowser();
    }

    return screenshots;
  }

  async captureWithRenderModes(
    url: string,
    viewportTypes: Array<'desktop' | 'mobile' | 'tablet'> = ['desktop'],
  ) {
    await this.initializeBrowser();

    const screenshots: ScreenshotResult[] = [];

    try {
      for (const viewportType of viewportTypes) {
        // Light mode
        const lightScreenshot = await this.captureScreenshot({
          url,
          viewportType,
          renderMode: 'light',
          waitStrategy: 'networkidle',
        });
        screenshots.push(lightScreenshot);

        // Dark mode
        const darkScreenshot = await this.captureScreenshot({
          url,
          viewportType,
          renderMode: 'dark',
          waitStrategy: 'networkidle',
        });
        screenshots.push(darkScreenshot);
      }
    } finally {
      await this.closeBrowser();
    }

    return screenshots;
  }
}
