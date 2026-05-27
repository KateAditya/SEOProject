import { Injectable, Logger } from '@nestjs/common';
import { chromium, firefox, webkit, Browser, Page, BrowserContext } from 'playwright';
import * as cheerio from 'cheerio';

export interface CrawlConfig {
  startUrl: string;
  maxPages: number;
  crawlMode: 'quick' | 'standard' | 'deep' | 'exhaustive';
  allowedDomains: string[];
  crawlMobileVersion: boolean;
  respectRobotsTxt: boolean;
  followCanonical: boolean;
  captureMetadata: boolean;
  captureImages: boolean;
  captureSchema: boolean;
}

export interface CrawledPage {
  url: string;
  title?: string;
  metaDescription?: string;
  statusCode?: number;
  contentType?: string;
  contentLength?: number;
  canonicalUrl?: string;
  noindex: boolean;
  nofollow: boolean;
  h1Count: number;
  h2Count: number;
  headings: any[];
  schemaData?: any[];
  openGraphData?: Record<string, string>;
  twitterCardData?: Record<string, string>;
  structuredData?: any[];
  images: any[];
  internalLinks: string[];
  externalLinks: string[];
  hreflangs?: any[];
  loadTimeMs: number;
  crawledAt: Date;
}

export interface CrawlSession {
  sessionId: string;
  domain: string;
  startUrl: string;
  robotsTxtContent?: string;
  sitemapUrls: string[];
  discoveredLinks: string[];
  crawledPages: CrawledPage[];
  errors: any[];
}

@Injectable()
export class CrawlerService {
  private readonly logger = new Logger(CrawlerService.name);
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private crawledUrls: Set<string> = new Set();
  private queue: string[] = [];

  async initializeBrowser(headless = true) {
    try {
      this.browser = await chromium.launch({ headless });
      this.context = await this.browser.createContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 RankForgeCrawler/1.0',
      });
      this.logger.log('Browser initialized');
    } catch (error) {
      this.logger.error('Failed to initialize browser', error);
      throw error;
    }
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.context = null;
      this.logger.log('Browser closed');
    }
  }

  async fetchRobotsTxt(domain: string): Promise<string | null> {
    try {
      const response = await fetch(`https://${domain}/robots.txt`, {
        timeout: 5000,
      });
      return response.ok ? await response.text() : null;
    } catch {
      return null;
    }
  }

  async fetchSitemaps(domain: string): Promise<string[]> {
    const sitemaps: string[] = [];
    try {
      const response = await fetch(`https://${domain}/sitemap.xml`, { timeout: 5000 });
      if (response.ok) {
        const text = await response.text();
        const matches = text.match(/https?:\/\/[^\s<>"{}|\\^`\[\]]+\.xml/g) || [];
        sitemaps.push(...matches);
      }
    } catch {
      // Fallback: just add common sitemap URLs
      sitemaps.push(`https://${domain}/sitemap.xml`);
    }
    return sitemaps;
  }

  isInternalLink(url: string, domain: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname === domain || urlObj.hostname === `www.${domain}`;
    } catch {
      return false;
    }
  }

  async crawlPage(url: string, config: CrawlConfig): Promise<CrawledPage | null> {
    if (!this.context) {
      throw new Error('Browser not initialized');
    }

    try {
      const page = await this.context.newPage();
      const startTime = Date.now();

      // Set viewport
      await page.setViewportSize({ width: 1920, height: 1080 });

      // Navigate
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

      if (!response) {
        throw new Error('Failed to navigate to URL');
      }

      const statusCode = response.status();
      const contentType = response.headers()['content-type'];
      const loadTime = Date.now() - startTime;

      // Get HTML
      const html = await page.content();
      const $ = cheerio.load(html);

      // Extract metadata
      const title = $('title').text() || $('meta[property="og:title"]').attr('content') || '';
      const metaDescription = $('meta[name="description"]').attr('content') || '';
      const canonicalUrl = $('link[rel="canonical"]').attr('href');
      const robotsMeta = $('meta[name="robots"]').attr('content') || '';
      const noindex = robotsMeta.includes('noindex');
      const nofollow = robotsMeta.includes('nofollow');

      // Count headings
      const h1Count = $('h1').length;
      const h2Count = $('h2').length;
      const headings = $('h1, h2, h3').map((_, el) => ({
        tag: $(el).prop('tagName').toLowerCase(),
        text: $(el).text(),
      })).get();

      // Extract structured data
      const schemaData = $('script[type="application/ld+json"]').map((_, el) => {
        try {
          return JSON.parse($(el).html() || '{}');
        } catch {
          return null;
        }
      }).get().filter(Boolean);

      // Extract OG tags
      const openGraphData: Record<string, string> = {};
      $('meta[property^="og:"]').each((_, el) => {
        const property = $(el).attr('property')?.replace('og:', '') || '';
        const content = $(el).attr('content') || '';
        openGraphData[property] = content;
      });

      // Extract Twitter Card
      const twitterCardData: Record<string, string> = {};
      $('meta[name^="twitter:"]').each((_, el) => {
        const name = $(el).attr('name')?.replace('twitter:', '') || '';
        const content = $(el).attr('content') || '';
        twitterCardData[name] = content;
      });

      // Extract images
      const images = $('img').map((_, el) => ({
        src: $(el).attr('src'),
        alt: $(el).attr('alt'),
        title: $(el).attr('title'),
      })).get();

      // Extract links
      const internalLinks: string[] = [];
      const externalLinks: string[] = [];
      $('a[href]').each((_, el) => {
        const href = $(el).attr('href');
        if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
          try {
            const linkUrl = new URL(href, url);
            if (this.isInternalLink(linkUrl.hostname, new URL(url).hostname)) {
              internalLinks.push(linkUrl.href);
            } else {
              externalLinks.push(linkUrl.href);
            }
          } catch {
            // Invalid URL
          }
        }
      });

      // Extract hreflangs
      const hreflangs = $('link[rel="alternate"][hreflang]').map((_, el) => ({
        hreflang: $(el).attr('hreflang'),
        href: $(el).attr('href'),
      })).get();

      await page.close();

      return {
        url,
        title,
        metaDescription,
        statusCode,
        contentType,
        canonicalUrl,
        noindex,
        nofollow,
        h1Count,
        h2Count,
        headings,
        schemaData: config.captureSchema ? schemaData : undefined,
        openGraphData,
        twitterCardData,
        images: config.captureImages ? images : [],
        internalLinks: Array.from(new Set(internalLinks)),
        externalLinks: Array.from(new Set(externalLinks)),
        hreflangs,
        loadTimeMs: loadTime,
        crawledAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Error crawling ${url}:`, error);
      return null;
    }
  }

  async startCrawl(config: CrawlConfig, onProgress?: (page: CrawledPage, index: number) => void): Promise<CrawlSession> {
    await this.initializeBrowser();

    const domain = new URL(config.startUrl).hostname;
    const session: CrawlSession = {
      sessionId: `crawl_${Date.now()}`,
      domain,
      startUrl: config.startUrl,
      discoveredLinks: [],
      crawledPages: [],
      errors: [],
      sitemapUrls: [],
    };

    try {
      // Fetch robots.txt
      if (config.respectRobotsTxt) {
        session.robotsTxtContent = (await this.fetchRobotsTxt(domain)) || undefined;
      }

      // Fetch sitemaps
      session.sitemapUrls = await this.fetchSitemaps(domain);

      // Initialize queue
      this.queue = [config.startUrl];
      this.crawledUrls.clear();

      let pageCount = 0;

      while (this.queue.length > 0 && pageCount < config.maxPages) {
        const url = this.queue.shift();
        if (!url || this.crawledUrls.has(url)) continue;

        this.crawledUrls.add(url);

        const page = await this.crawlPage(url, config);
        if (page) {
          session.crawledPages.push(page);
          onProgress?.(page, pageCount);

          // Add discovered links to queue
          const linksToAdd = config.crawlMode === 'quick' ? 10 : 
                             config.crawlMode === 'standard' ? 50 :
                             config.crawlMode === 'deep' ? 200 : 500;

          for (const link of page.internalLinks) {
            if (this.queue.length < config.maxPages && !this.crawledUrls.has(link)) {
              this.queue.push(link);
              session.discoveredLinks.push(link);
            }
          }
        }

        pageCount++;
      }
    } catch (error) {
      this.logger.error('Crawl failed:', error);
      session.errors.push({ error: String(error), timestamp: new Date() });
    } finally {
      await this.closeBrowser();
    }

    return session;
  }
}
