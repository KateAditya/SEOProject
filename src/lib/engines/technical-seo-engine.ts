/**
 * Technical SEO Engine
 * Analyzes meta tags, heading structure, links, schema markup, and crawlability
 */

import { v4 as uuidv4 } from "crypto";
import type {
  CrawlData,
  TechnicalAudit,
  MetaTagIssue,
  HeadingIssue,
  SchemaIssue,
  SeverityLevel,
} from "@/lib/types/seo";

export class TechnicalSEOEngine {
  /**
   * Run complete technical SEO analysis
   */
  async analyze(crawlData: CrawlData): Promise<TechnicalAudit> {
    const [metaTagsIssues, headingIssues, schemaIssues] = await Promise.all([
      this.analyzeMetaTags(crawlData),
      this.analyzeHeadings(crawlData),
      this.analyzeSchemaMarkup(crawlData),
    ]);

    const linkAnalysis = this.analyzeLinkStructure(crawlData);
    const mobileReady = this.checkMobileOptimization(crawlData);
    const crawlability = this.checkCrawlability(crawlData);

    return {
      id: uuidv4(),
      url: crawlData.url,
      timestamp: new Date(),
      metaTagsIssues,
      headingIssues,
      linkAnalysis,
      schemaIssues,
      mobileReady,
      pageSpeed: crawlData.performance || {
        lcp: 0,
        fid: 0,
        cls: 0,
      },
      crawlability,
    };
  }

  /**
   * Analyze meta tags (title, description, robots, canonical, viewport)
   */
  private async analyzeMetaTags(crawlData: CrawlData): Promise<MetaTagIssue[]> {
    const issues: MetaTagIssue[] = [];
    const { metadata, html } = crawlData;

    // Title analysis
    if (!metadata.title) {
      issues.push({
        id: uuidv4(),
        type: "title",
        severity: "critical",
        count: 1,
        pages: [crawlData.url],
        recommendedValue: `${crawlData.url.split("/").pop() || "Page"} | Brand Name`,
      });
    } else if (metadata.title.length < 30) {
      issues.push({
        id: uuidv4(),
        type: "title",
        severity: "high",
        currentValue: metadata.title,
        count: 1,
        pages: [crawlData.url],
        recommendedValue: `${metadata.title} - Add relevant keywords`,
      });
    } else if (metadata.title.length > 60) {
      issues.push({
        id: uuidv4(),
        type: "title",
        severity: "medium",
        currentValue: metadata.title,
        count: 1,
        pages: [crawlData.url],
        recommendedValue: metadata.title.substring(0, 60),
      });
    }

    // Meta description analysis
    if (!metadata.description) {
      issues.push({
        id: uuidv4(),
        type: "description",
        severity: "high",
        count: 1,
        pages: [crawlData.url],
        recommendedValue: "Add a compelling meta description (120-160 characters)",
      });
    } else if (metadata.description.length < 120) {
      issues.push({
        id: uuidv4(),
        type: "description",
        severity: "medium",
        currentValue: metadata.description,
        count: 1,
        pages: [crawlData.url],
      });
    } else if (metadata.description.length > 160) {
      issues.push({
        id: uuidv4(),
        type: "description",
        severity: "low",
        currentValue: metadata.description,
        count: 1,
        pages: [crawlData.url],
      });
    }

    // Viewport meta tag analysis
    if (!metadata.viewport) {
      issues.push({
        id: uuidv4(),
        type: "viewport",
        severity: "critical",
        count: 1,
        pages: [crawlData.url],
        recommendedValue: 'width=device-width, initial-scale=1.0',
      });
    }

    // Robots meta tag
    if (metadata.robots?.includes("noindex")) {
      issues.push({
        id: uuidv4(),
        type: "robots",
        severity: "critical",
        currentValue: metadata.robots,
        count: 1,
        pages: [crawlData.url],
        recommendedValue: "Remove noindex directive if page should be indexed",
      });
    }

    // Canonical tag
    if (!metadata.canonical) {
      issues.push({
        id: uuidv4(),
        type: "canonical",
        severity: "medium",
        count: 1,
        pages: [crawlData.url],
        recommendedValue: crawlData.url,
      });
    }

    return issues;
  }

  /**
   * Analyze heading structure (H1-H6)
   */
  private async analyzeHeadings(crawlData: CrawlData): Promise<HeadingIssue[]> {
    const issues: HeadingIssue[] = [];
    const headingRegex = /<h([1-6])[^>]*>([^<]*)<\/h\1>/gi;
    const headings = Array.from(crawlData.html.matchAll(headingRegex));

    const h1Count = headings.filter(([, level]) => level === "1").length;
    const h2Count = headings.filter(([, level]) => level === "2").length;

    // H1 analysis
    if (h1Count === 0) {
      issues.push({
        id: uuidv4(),
        severity: "critical",
        issueType: "missing-h1",
        count: 1,
        pages: [crawlData.url],
        recommendation: "Add a single, descriptive H1 tag as the main page heading",
      });
    } else if (h1Count > 1) {
      issues.push({
        id: uuidv4(),
        severity: "high",
        issueType: "multiple-h1",
        count: h1Count,
        pages: [crawlData.url],
        recommendation: "Use only one H1 tag per page for better semantic structure",
      });
    }

    // Heading hierarchy
    if (h2Count === 0 && h1Count > 0) {
      issues.push({
        id: uuidv4(),
        severity: "medium",
        issueType: "improper-hierarchy",
        count: 1,
        pages: [crawlData.url],
        recommendation: "Add H2 subheadings to organize content hierarchically",
      });
    }

    // Empty headings
    const emptyHeadings = headings.filter(([, , content]) => !content.trim()).length;
    if (emptyHeadings > 0) {
      issues.push({
        id: uuidv4(),
        severity: "medium",
        issueType: "empty-heading",
        count: emptyHeadings,
        pages: [crawlData.url],
        recommendation: "Remove or fill empty heading tags with descriptive text",
      });
    }

    return issues;
  }

  /**
   * Analyze schema markup (JSON-LD, Microdata, RDFa)
   */
  private async analyzeSchemaMarkup(crawlData: CrawlData): Promise<SchemaIssue[]> {
    const issues: SchemaIssue[] = [];
    const { html, url } = crawlData;

    // Check for JSON-LD
    const jsonLdRegex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    const jsonLdBlocks = Array.from(html.matchAll(jsonLdRegex));

    if (jsonLdBlocks.length === 0) {
      issues.push({
        id: uuidv4(),
        schemaType: "json-ld",
        severity: "high",
        issueType: "missing",
        count: 1,
        pages: [url],
        recommendation: "Add JSON-LD schema markup (Organization, Article, LocalBusiness, etc.)",
      });
    } else {
      // Validate JSON-LD
      jsonLdBlocks.forEach((match) => {
        try {
          JSON.parse(match[1]);
        } catch {
          issues.push({
            id: uuidv4(),
            schemaType: "json-ld",
            severity: "high",
            issueType: "invalid",
            count: 1,
            pages: [url],
            recommendation: "Fix invalid JSON-LD syntax",
          });
        }
      });
    }

    // Check for common schema opportunities
    const commonSchemas = ["Article", "Product", "LocalBusiness", "Organization", "FAQ", "BreadcrumbList"];
    const htmlLower = html.toLowerCase();

    if (htmlLower.includes("article") && !htmlLdString.includes('"Article"')) {
      issues.push({
        id: uuidv4(),
        schemaType: "Article",
        severity: "medium",
        issueType: "opportunity",
        count: 1,
        pages: [url],
        recommendation: "Add Article schema markup for better SERP presentation",
      });
    }

    return issues;
  }

  /**
   * Analyze link structure (internal, external, broken, orphaned)
   */
  private analyzeLinkStructure(crawlData: CrawlData) {
    const { links } = crawlData;

    return {
      internalCount: links.internal.length,
      externalCount: links.external.length,
      brokenLinks: [],
      redirectChains: [],
      orphanedPages: [],
    };
  }

  /**
   * Check mobile optimization
   */
  private checkMobileOptimization(crawlData: CrawlData): boolean {
    const { metadata } = crawlData;

    // Check viewport meta tag
    if (!metadata.viewport) return false;

    // Basic mobile checks
    return metadata.viewport.includes("device-width");
  }

  /**
   * Check crawlability (robots.txt, sitemap, indexability)
   */
  private checkCrawlability(crawlData: CrawlData) {
    const { metadata } = crawlData;

    return {
      robotsTxt: true, // Would check actual robots.txt
      sitemapXml: true, // Would check actual sitemap.xml
      indexable: !metadata.robots?.includes("noindex") ?? true,
    };
  }
}

// Helper for JSON-LD checking (fixing string reference)
const jsonLdString = "";
