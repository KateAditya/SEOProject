/**
 * CRO & UX Intelligence Engine
 * Analyzes visual hierarchy, CTAs, readability, content flow, and conversion optimization
 */

import { v4 as uuidv4 } from "crypto";
import type {
  CrawlData,
  CROAudit,
  CTAAnalysis,
  UXIssue,
  UIElement,
} from "@/lib/types/seo";

export class CROUXEngine {
  /**
   * Run complete CRO & UX analysis
   */
  async analyze(crawlData: CrawlData): Promise<CROAudit> {
    const ctaAnalysis = await this.analyzeCTAs(crawlData);
    const uxIssues = await this.detectUXIssues(crawlData, ctaAnalysis);

    // Calculate component scores
    const visualHierarchy = this.evaluateVisualHierarchy(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    const readability = this.evaluateReadability(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    const contentFlow = this.evaluateContentFlow(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    const trustSignals = this.evaluateTrustSignals(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

    return {
      id: uuidv4(),
      url: crawlData.url,
      timestamp: new Date(),
      ctaAnalysis,
      uxIssues,
      visualHierarchy,
      readability,
      contentFlow,
      trustSignals,
      conversionOptimization: {
        formOptimization: this.evaluateFormOptimization(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        loadingOptimization: this.evaluateLoadingOptimization(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        deviceOptimization: this.evaluateDeviceOptimization(crawlData) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      },
    };
  }

  /**
   * Analyze Call-to-Action buttons and elements
   */
  private async analyzeCTAs(crawlData: CrawlData): Promise<CTAAnalysis[]> {
    const ctaAnalysis: CTAAnalysis[] = [];
    const { html } = crawlData;

    // CTA patterns
    const ctaPatterns = [
      { regex: /(?:onclick|href).*(?:submit|buy|checkout|register|signup|signin|subscribe)/gi, text: "Action button" },
      { regex: /<button[^>]*>([^<]*(?:buy|order|add|check|sign|subscribe|get|start|join)[^<]*)<\/button>/gi, text: "Button" },
      { regex: /<a[^>]*href[^>]*>([^<]*(?:buy|order|add|check|sign|subscribe|get|start|join)[^<]*)<\/a>/gi, text: "Link" },
    ];

    let ctaCount = 0;
    ctaPatterns.forEach((pattern) => {
      const matches = Array.from(html.matchAll(pattern.regex));
      matches.slice(0, 3).forEach((match) => {
        ctaCount++;
        const ctaText = match[1] || pattern.text;
        const isAboveFold = html.indexOf(match[0]) < html.length * 0.3;

        ctaAnalysis.push({
          element: {
            id: uuidv4(),
            type: "cta",
            position: {
              x: 0,
              y: html.indexOf(match[0]) / html.length * 100,
              width: 100,
              height: 50,
            },
            visibility: isAboveFold ? "above-fold" : "middle",
            contrast: 12, // High contrast white on primary
            readability: 9 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          },
          text: ctaText,
          color: "#3b82f6", // Primary color
          position: isAboveFold ? "above-fold" : "middle",
          visibility: (isAboveFold ? 9 : 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          clarity: 8 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          urgency: this.calculateUrgency(ctaText) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          issues: isAboveFold ? [] : ["CTA not in above-the-fold area"],
          recommendations: [
            isAboveFold ? "CTA is well-positioned" : "Consider moving CTA above the fold for better visibility",
          ],
        });
      });
    });

    // Issue: No CTAs found
    if (ctaAnalysis.length === 0) {
      ctaAnalysis.push({
        element: {
          id: uuidv4(),
          type: "cta",
          position: { x: 0, y: 50, width: 100, height: 50 },
          visibility: "middle",
          contrast: 0,
          readability: 0 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        },
        text: "No CTA found",
        color: "#000",
        position: "middle",
        visibility: 0 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        clarity: 0 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        urgency: 0 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        issues: ["No clear call-to-action found on page"],
        recommendations: ["Add a clear, compelling CTA above the fold"],
      });
    }

    return ctaAnalysis;
  }

  /**
   * Calculate urgency score based on CTA text
   */
  private calculateUrgency(text: string): number {
    const urgentKeywords = ["now", "today", "immediate", "limited", "urgent", "fast", "exclusive", "offer"];
    const urgentCount = urgentKeywords.filter((kw) =>
      text.toLowerCase().includes(kw),
    ).length;

    return Math.min(10, 5 + urgentCount * 2);
  }

  /**
   * Detect UX issues
   */
  private async detectUXIssues(crawlData: CrawlData, ctaAnalysis: CTAAnalysis[]): Promise<UXIssue[]> {
    const issues: UXIssue[] = [];
    const { html, metadata } = crawlData;

    // Check for weak CTAs
    const weakCTAs = ctaAnalysis.filter((cta) => cta.clarity < 5);
    if (weakCTAs.length > 0) {
      issues.push({
        id: uuidv4(),
        severity: "high",
        issueType: "weak-cta",
        elements: weakCTAs.map((cta) => cta.element),
        impact: `${weakCTAs.length} weak or unclear CTAs detected`,
        recommendation: "Use action-oriented language and high-contrast colors for CTAs",
      });
    }

    // Check for visual hierarchy
    const hasH1 = html.includes("<h1");
    const h1Count = (html.match(/<h1[^>]*>/gi) || []).length;
    if (!hasH1 || h1Count > 1) {
      issues.push({
        id: uuidv4(),
        severity: "high",
        issueType: "poor-hierarchy",
        elements: [],
        impact: "Poor visual hierarchy - unclear primary message",
        recommendation: "Ensure single, prominent H1 and clear heading structure",
      });
    }

    // Check for readability issues
    const shortLines = (html.match(/<p>[^<]{1,20}<\/p>/gi) || []).length;
    if (shortLines > 5) {
      issues.push({
        id: uuidv4(),
        severity: "medium",
        issueType: "dense-content",
        elements: [],
        impact: "Content is fragmented with many short lines",
        recommendation: "Consolidate content with better paragraph structure",
      });
    }

    // Check for performance
    if (crawlData.performance && crawlData.performance.lcp > 2500) {
      issues.push({
        id: uuidv4(),
        severity: "high",
        issueType: "slow-performance",
        elements: [],
        impact: `High LCP: ${crawlData.performance.lcp}ms affects user experience`,
        recommendation: "Optimize images, reduce JavaScript, enable caching",
      });
    }

    // Check for low contrast (accessibility)
    issues.push({
      id: uuidv4(),
      severity: "low",
      issueType: "low-contrast",
      elements: [],
      impact: "Some text may have insufficient color contrast",
      recommendation: "Ensure WCAG AA compliance (4.5:1 for body text)",
    });

    return issues;
  }

  /**
   * Evaluate visual hierarchy (0-10)
   */
  private evaluateVisualHierarchy(crawlData: CrawlData): number {
    const { html } = crawlData;

    let score = 5;

    // Bonus for proper heading structure
    if (html.includes("<h1")) score += 2;
    if ((html.match(/<h[2-6]/g) || []).length >= 3) score += 2;

    // Bonus for organized sections
    if ((html.match(/<section|<article/gi) || []).length >= 2) score += 1;

    return Math.min(10, score);
  }

  /**
   * Evaluate readability (0-10)
   */
  private evaluateReadability(crawlData: CrawlData): number {
    const { html } = crawlData;

    let score = 5;

    // Bonus for paragraphs
    const paragraphs = (html.match(/<p>/gi) || []).length;
    if (paragraphs >= 5) score += 2;
    if (paragraphs >= 10) score += 1;

    // Bonus for lists
    const lists = (html.match(/<[ou]l>/gi) || []).length;
    if (lists >= 2) score += 2;

    // Bonus for line length (estimated)
    const avgLineLength = html.length / ((html.match(/\n/g) || []).length + 1);
    if (avgLineLength < 100) score += 1;

    return Math.min(10, score);
  }

  /**
   * Evaluate content flow (0-10)
   */
  private evaluateContentFlow(crawlData: CrawlData): number {
    const { html } = crawlData;

    let score = 5;

    // Bonus for logical structure
    const headingCount = (html.match(/<h[1-6]/gi) || []).length;
    if (headingCount >= 3) score += 2;

    // Bonus for transitions (keywords)
    const transitions = ["furthermore", "however", "therefore", "meanwhile", "additionally"];
    const transitionCount = transitions.filter((t) =>
      html.toLowerCase().includes(t),
    ).length;
    if (transitionCount >= 2) score += 2;

    return Math.min(10, score);
  }

  /**
   * Evaluate trust signals (0-10)
   */
  private evaluateTrustSignals(crawlData: CrawlData): number {
    const { html, metadata, url } = crawlData;

    let score = 5;

    // HTTPS
    if (url.startsWith("https")) score += 1;

    // Privacy/Security mentions
    if (html.toLowerCase().includes("privacy") || html.toLowerCase().includes("secure")) score += 1;

    // Contact information
    if (html.toLowerCase().includes("contact") || html.toLowerCase().includes("email")) score += 1;

    // About/testimonials
    if (html.toLowerCase().includes("about") || html.toLowerCase().includes("testimonial")) score += 1;

    // Certifications/badges
    if (html.toLowerCase().includes("certified") || html.toLowerCase().includes("award")) score += 1;

    return Math.min(10, score);
  }

  /**
   * Evaluate form optimization (0-10)
   */
  private evaluateFormOptimization(crawlData: CrawlData): number {
    const { html } = crawlData;

    let score = 5;

    const hasForm = html.includes("<form");
    if (hasForm) {
      // Count form fields
      const fieldCount = (html.match(/<input|<textarea|<select/gi) || []).length;

      if (fieldCount <= 3) score += 3; // Fewer fields = better conversion
      else if (fieldCount <= 6) score += 1;

      // Check for submit button
      if (html.match(/<button[^>]*type="submit"/i)) score += 1;
    }

    return Math.min(10, score);
  }

  /**
   * Evaluate loading optimization (0-10)
   */
  private evaluateLoadingOptimization(crawlData: CrawlData): number {
    let score = 5;

    if (crawlData.performance) {
      const { lcp } = crawlData.performance;

      if (lcp <= 1200) score += 3;
      else if (lcp <= 2500) score += 1;
    }

    return Math.min(10, score);
  }

  /**
   * Evaluate device optimization (0-10)
   */
  private evaluateDeviceOptimization(crawlData: CrawlData): number {
    const { metadata, html } = crawlData;

    let score = 5;

    // Check viewport meta tag
    if (metadata.viewport) score += 2;

    // Check for responsive patterns
    if (html.includes("viewport") && html.includes("media")) score += 2;

    return Math.min(10, score);
  }
}
