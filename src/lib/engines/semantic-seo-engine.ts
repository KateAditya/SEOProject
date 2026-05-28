/**
 * Semantic SEO Engine
 * Analyzes entities, topic clusters, keyword distribution, EEAT signals
 */

import { v4 as uuidv4 } from "crypto";
import type {
  CrawlData,
  SemanticAudit,
  SemanticEntity,
  TopicCluster,
  KeywordAnalysis,
  EEATSignals,
} from "@/lib/types/seo";

export class SemanticSEOEngine {
  /**
   * Run complete semantic analysis
   */
  async analyze(crawlData: CrawlData): Promise<SemanticAudit> {
    const entities = await this.extractEntities(crawlData);
    const topicClusters = await this.generateTopicClusters(crawlData, entities);
    const keywords = await this.analyzeKeywords(crawlData);
    const eeatSignals = await this.analyzeEEAT(crawlData);

    // Calculate semantic scores
    const semanticCoverage = this.calculateSemanticCoverage(entities, keywords) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    const topicalAuthority = this.calculateTopicalAuthority(topicClusters, keywords) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

    return {
      id: uuidv4(),
      url: crawlData.url,
      timestamp: new Date(),
      entities,
      topicClusters,
      keywords,
      eeatSignals,
      semanticCoverage,
      topicalAuthority,
    };
  }

  /**
   * Extract named entities from content
   */
  private async extractEntities(crawlData: CrawlData): Promise<SemanticEntity[]> {
    const entities: SemanticEntity[] = [];
    const { html, metadata, url } = crawlData;

    // Extract text content
    const textContent = html.replace(/<[^>]*>/g, " ").toLowerCase();

    // Entity patterns
    const patterns = {
      organization: /(?:company|organization|brand|inc|ltd|corp|corporation)\s+([a-z\s]+)/gi,
      person: /(?:by|author|written by|founder|ceo)\s+([a-z\s]+)/gi,
      location: /(?:in|at|located|based)\s+([a-z\s]+)/gi,
      product: /(?:product|service|solution|offering)\s+([a-z0-9\s]+)/gi,
    };

    // Extract from metadata
    if (metadata.title) {
      entities.push({
        id: uuidv4(),
        name: metadata.title.split("|")[0].trim(),
        type: "concept",
        mentions: 1,
        relatedEntities: [],
      });
    }

    // Extract organizations
    const orgMatches = Array.from(textContent.matchAll(patterns.organization));
    orgMatches.slice(0, 5).forEach((match) => {
      entities.push({
        id: uuidv4(),
        name: match[1].trim(),
        type: "brand",
        mentions: (textContent.match(new RegExp(match[1], "gi")) || []).length,
        relatedEntities: [],
      });
    });

    // Extract people
    const personMatches = Array.from(textContent.matchAll(patterns.person));
    personMatches.slice(0, 3).forEach((match) => {
      entities.push({
        id: uuidv4(),
        name: match[1].trim(),
        type: "person",
        mentions: (textContent.match(new RegExp(match[1], "gi")) || []).length,
        relatedEntities: [],
      });
    });

    // Extract locations
    const locationMatches = Array.from(textContent.matchAll(patterns.location));
    locationMatches.slice(0, 5).forEach((match) => {
      entities.push({
        id: uuidv4(),
        name: match[1].trim(),
        type: "location",
        mentions: (textContent.match(new RegExp(match[1], "gi")) || []).length,
        relatedEntities: [],
      });
    });

    return entities;
  }

  /**
   * Generate topic clusters based on entities and keywords
   */
  private async generateTopicClusters(
    crawlData: CrawlData,
    entities: SemanticEntity[],
  ): Promise<TopicCluster[]> {
    const clusters: TopicCluster[] = [];
    const { metadata, html } = crawlData;

    // Main topic from title
    const mainTopic = metadata.title ? metadata.title.split("|")[0].trim() : "Untitled";

    // Extract potential subtopics from headings
    const headingRegex = /<h[2-3][^>]*>([^<]*)<\/h[2-3]>/gi;
    const headings = Array.from(html.matchAll(headingRegex)).map(([, content]) => content.trim());

    clusters.push({
      id: uuidv4(),
      mainTopic,
      subtopics: headings.slice(0, 5),
      relatedKeywords: entities
        .filter((e) => e.mentions >= 2)
        .map((e) => e.name),
      semanticScore: Math.min(10, Math.max(0, entities.length)) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      contentPages: [crawlData.url],
      gaps: this.identifyTopicGaps(mainTopic, headings),
    });

    return clusters;
  }

  /**
   * Identify gaps in topic coverage
   */
  private identifyTopicGaps(mainTopic: string, subtopics: string[]): string[] {
    const gaps: string[] = [];

    // Common subtopics that should be covered
    const commonSubtopics = ["benefits", "features", "pricing", "use cases", "best practices", "faq"];

    commonSubtopics.forEach((sub) => {
      if (!subtopics.some((s) => s.toLowerCase().includes(sub))) {
        gaps.push(sub);
      }
    });

    return gaps;
  }

  /**
   * Analyze keyword distribution and semantic variations
   */
  private async analyzeKeywords(crawlData: CrawlData): Promise<KeywordAnalysis[]> {
    const keywords: KeywordAnalysis[] = [];
    const { html, metadata } = crawlData;

    // Extract primary keyword from title
    const titleKeywords = metadata.title ? metadata.title.split(" ").slice(0, 3).join(" ") : "";

    if (titleKeywords) {
      keywords.push({
        keyword: titleKeywords,
        searchIntent: "navigational",
        semanticVariations: this.generateSemanticVariations(titleKeywords),
        density: this.calculateKeywordDensity(html, titleKeywords),
        distribution: "good",
        relatedKeywords: [],
        opportunity: 8 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      });
    }

    // Extract from description
    if (metadata.description) {
      const descKeywords = metadata.description.split(" ").slice(0, 4).join(" ");
      keywords.push({
        keyword: descKeywords,
        searchIntent: "informational",
        semanticVariations: this.generateSemanticVariations(descKeywords),
        density: this.calculateKeywordDensity(html, descKeywords),
        distribution: "good",
        relatedKeywords: [],
        opportunity: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      });
    }

    return keywords;
  }

  /**
   * Generate semantic variations of a keyword
   */
  private generateSemanticVariations(keyword: string): string[] {
    const variations: string[] = [keyword];

    // Simple variations
    const words = keyword.split(" ");
    if (words.length > 1) {
      variations.push(words.reverse().join(" ")); // Reverse order
      variations.push(`${keyword}s`); // Plural
      variations.push(`best ${keyword}`); // Common prefix
    }

    return variations;
  }

  /**
   * Calculate keyword density
   */
  private calculateKeywordDensity(html: string, keyword: string): number {
    const text = html.replace(/<[^>]*>/g, " ");
    const words = text.split(/\s+/).length;
    const keywordCount = (text.match(new RegExp(keyword, "gi")) || []).length;

    return words > 0 ? keywordCount / words : 0;
  }

  /**
   * Analyze EEAT signals (Expertise, Authority, Experience, Trustworthiness)
   */
  private async analyzeEEAT(crawlData: CrawlData): Promise<EEATSignals> {
    const { html, metadata, url } = crawlData;

    // Check for trust signals
    const hasSecureConnection = url.startsWith("https");
    const hasPrivacyPolicy = html.toLowerCase().includes("privacy");
    const hasContactInfo = html.toLowerCase().includes("contact") || html.toLowerCase().includes("email");

    // Check for expertise indicators
    const hasAuthorInfo = html.toLowerCase().includes("by ") || html.toLowerCase().includes("author");
    const hasPublicationDates = /\d{4}-\d{2}-\d{2}|published|updated/i.test(html);

    // Count outbound links (authority indicator)
    const externalLinks = (html.match(/href="https?:\/\/(?!(?:www\.)?[^/]*(?:localhost|127.0.0.1))/gi) || []).length;

    return {
      expertise: {
        credentials: hasAuthorInfo ? ["Author identified"] : [],
        publications: hasPublicationDates ? 1 : 0,
        score: (hasAuthorInfo && hasPublicationDates ? 7 : 5) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      },
      authority: {
        backlinks: 0, // Would need external API
        citations: 0, // Would need external API
        score: (externalLinks > 5 ? 7 : 5) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      },
      trustworthiness: {
        securitySignals: hasSecureConnection,
        privacyPolicy: hasPrivacyPolicy,
        contactInfo: hasContactInfo,
        score: (hasSecureConnection && (hasPrivacyPolicy || hasContactInfo) ? 8 : 6) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      },
      experience: {
        contentAge: 365, // Assume 1 year
        updateFrequency: "monthly",
        userReviews: 0, // Would need external API
        score: 6 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
      },
      overallScore: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
    };
  }

  /**
   * Calculate semantic coverage score
   */
  private calculateSemanticCoverage(entities: SemanticEntity[], keywords: KeywordAnalysis[]): number {
    let score = 0;

    // Entity coverage (max 4 points)
    if (entities.length >= 5) score += 4;
    else if (entities.length >= 3) score += 3;
    else if (entities.length >= 1) score += 2;

    // Keyword coverage (max 3 points)
    if (keywords.length >= 5) score += 3;
    else if (keywords.length >= 3) score += 2;
    else if (keywords.length >= 1) score += 1;

    // Entity interconnection (max 3 points)
    const interconnected = entities.filter((e) => e.relatedEntities.length > 0).length;
    if (interconnected >= 3) score += 3;
    else if (interconnected >= 1) score += 2;

    return Math.min(10, score);
  }

  /**
   * Calculate topical authority score
   */
  private calculateTopicalAuthority(clusters: TopicCluster[], keywords: KeywordAnalysis[]): number {
    let score = 0;

    // Topic cluster depth (max 4 points)
    const avgSubtopics = clusters.reduce((sum, c) => sum + c.subtopics.length, 0) / clusters.length;
    if (avgSubtopics >= 5) score += 4;
    else if (avgSubtopics >= 3) score += 3;
    else if (avgSubtopics >= 1) score += 2;

    // Keyword variations (max 3 points)
    const totalVariations = keywords.reduce((sum, k) => sum + k.semanticVariations.length, 0);
    if (totalVariations >= 10) score += 3;
    else if (totalVariations >= 5) score += 2;
    else if (totalVariations >= 1) score += 1;

    // Content gaps (max 3 points)
    const avgGaps = clusters.reduce((sum, c) => sum + c.gaps.length, 0) / clusters.length;
    if (avgGaps === 0) score += 3;
    else if (avgGaps <= 2) score += 2;
    else if (avgGaps <= 4) score += 1;

    return Math.min(10, score);
  }
}
