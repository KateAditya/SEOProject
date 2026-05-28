/**
 * SEO Analysis Utilities
 * Helper functions for content analysis and metrics
 */

/**
 * Extract text content from HTML
 */
export function extractTextContent(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Calculate reading time in minutes
 */
export function calculateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

/**
 * Calculate text readability score (Flesch-Kincaid)
 */
export function calculateReadabilityScore(text: string): number {
  const words = text.split(/\s+/).length;
  const sentences = text.split(/[.!?]+/).length;
  const syllables = countSyllables(text);

  if (words === 0 || sentences === 0) return 0;

  const score =
    0.39 * (words / sentences) +
    11.8 * (syllables / words) -
    15.59;

  return Math.max(0, Math.min(100, score));
}

/**
 * Count syllables in text
 */
function countSyllables(text: string): number {
  let count = 0;
  const words = text.toLowerCase().split(/\s+/);

  words.forEach((word) => {
    count += estimateSyllables(word);
  });

  return count;
}

/**
 * Estimate syllables in a word
 */
function estimateSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;

  let syllableCount = 0;
  let previousWasVowel = false;

  for (let i = 0; i < word.length; i++) {
    const isVowel = /[aeiouy]/.test(word[i]);
    if (isVowel && !previousWasVowel) {
      syllableCount++;
    }
    previousWasVowel = isVowel;
  }

  // Adjust for silent e
  if (word.endsWith("e")) syllableCount--;

  // Minimum 1 syllable
  return Math.max(1, syllableCount);
}

/**
 * Extract URLs from HTML
 */
export function extractUrls(html: string): { internal: string[]; external: string[] } {
  const urlRegex = /href=["']([^"']*?)["']/gi;
  const matches = Array.from(html.matchAll(urlRegex));

  const urls = matches.map(([, url]) => url);
  const baseUrl = new URL(typeof global !== "undefined" ? global.location?.href : "https://example.com");
  const baseHost = baseUrl.hostname;

  const internal: string[] = [];
  const external: string[] = [];

  urls.forEach((url) => {
    try {
      if (url.startsWith("#") || url.startsWith("javascript:") || url.startsWith("mailto:")) {
        // Skip fragments, JS, and mailto
        return;
      }

      const urlObj = new URL(url, baseUrl);
      if (urlObj.hostname === baseHost) {
        internal.push(url);
      } else {
        external.push(url);
      }
    } catch {
      // Invalid URL
    }
  });

  return { internal: [...new Set(internal)], external: [...new Set(external)] };
}

/**
 * Analyze paragraph lengths
 */
export function analyzeParagraphLengths(html: string): {
  total: number;
  avgLength: number;
  tooShort: number;
  tooLong: number;
} {
  const paragraphRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  const matches = Array.from(html.matchAll(paragraphRegex));

  const lengths = matches.map(([, content]) => {
    const text = content.replace(/<[^>]*>/g, "").trim();
    return text.split(/\s+/).length;
  });

  return {
    total: lengths.length,
    avgLength: lengths.length > 0 ? Math.round(lengths.reduce((a, b) => a + b) / lengths.length) : 0,
    tooShort: lengths.filter((l) => l < 20).length,
    tooLong: lengths.filter((l) => l > 150).length,
  };
}

/**
 * Check for duplicate content
 */
export function checkDuplicateContent(
  texts: string[],
): { hasDuplicates: boolean; duplicateGroups: string[][] } {
  const groups = new Map<string, string[]>();

  texts.forEach((text) => {
    const normalized = text.toLowerCase().trim();
    if (!groups.has(normalized)) {
      groups.set(normalized, []);
    }
    groups.get(normalized)!.push(text);
  });

  const duplicateGroups = Array.from(groups.values()).filter(
    (group) => group.length > 1,
  );

  return {
    hasDuplicates: duplicateGroups.length > 0,
    duplicateGroups,
  };
}

/**
 * Analyze image metadata
 */
export function analyzeImages(html: string): {
  total: number;
  withAlt: number;
  withoutAlt: number;
  avgAltLength: number;
} {
  const imgRegex = /<img[^>]*(?:alt=["']([^"']*?)["'])?[^>]*>/gi;
  const matches = Array.from(html.matchAll(imgRegex));

  const withAlt = matches.filter(([, alt]) => alt && alt.trim()).length;
  const altTexts = matches
    .map(([, alt]) => (alt ? alt.trim() : ""))
    .filter((alt) => alt);

  const avgAltLength =
    altTexts.length > 0
      ? Math.round(
        altTexts.reduce((sum, alt) => sum + alt.length, 0) / altTexts.length,
      )
      : 0;

  return {
    total: matches.length,
    withAlt,
    withoutAlt: matches.length - withAlt,
    avgAltLength,
  };
}

/**
 * Check for common SEO keywords in content
 */
export function findKeywordDensity(
  text: string,
  keyword: string,
): number {
  const words = text.toLowerCase().split(/\s+/).filter((w) => w.length > 0);
  const keywordCount = words.filter((w) => w.includes(keyword.toLowerCase())).length;

  return words.length > 0 ? (keywordCount / words.length) * 100 : 0;
}

/**
 * Analyze heading structure completeness
 */
export function analyzeHeadingStructure(html: string): {
  h1Count: number;
  h2Count: number;
  h3Count: number;
  isProper: boolean;
  issues: string[];
} {
  const h1Regex = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
  const h2Regex = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
  const h3Regex = /<h3[^>]*>([\s\S]*?)<\/h3>/gi;

  const h1Count = (html.match(h1Regex) || []).length;
  const h2Count = (html.match(h2Regex) || []).length;
  const h3Count = (html.match(h3Regex) || []).length;

  const issues: string[] = [];
  let isProper = true;

  if (h1Count === 0) {
    issues.push("Missing H1 tag");
    isProper = false;
  } else if (h1Count > 1) {
    issues.push("Multiple H1 tags detected");
    isProper = false;
  }

  if (h1Count > 0 && h2Count === 0) {
    issues.push("H1 present but no H2 subheadings");
  }

  return { h1Count, h2Count, h3Count, isProper, issues };
}

/**
 * Calculate SEO score for specific metric
 */
export function calculateMetricScore(
  value: number,
  min: number,
  max: number,
  ideal: number,
): number {
  if (value === ideal) return 10;

  const distanceFromIdeal = Math.abs(value - ideal);
  const maxDistance = Math.max(Math.abs(min - ideal), Math.abs(max - ideal));

  if (maxDistance === 0) return 10;

  const score = 10 - (distanceFromIdeal / maxDistance) * 10;
  return Math.max(0, Math.min(10, score));
}

/**
 * Generate metadata recommendation
 */
export function getMetadataRecommendation(
  type: string,
  value: string,
): { recommendation: string; idealLength: number; rating: "good" | "needs-work" | "critical" } {
  const recommendations: Record<string, any> = {
    title: {
      idealLength: 50,
      range: [30, 60],
      recommendation: "Keep titles between 30-60 characters",
      rating: value.length >= 30 && value.length <= 60 ? "good" : "needs-work",
    },
    description: {
      idealLength: 155,
      range: [120, 160],
      recommendation: "Keep descriptions between 120-160 characters",
      rating: value.length >= 120 && value.length <= 160 ? "good" : "needs-work",
    },
    h1: {
      idealLength: 40,
      range: [20, 70],
      recommendation: "Keep H1 between 20-70 characters",
      rating: value.length >= 20 && value.length <= 70 ? "good" : "needs-work",
    },
  };

  return (
    recommendations[type] || {
      recommendation: `Optimize ${type}`,
      idealLength: 50,
      rating: "needs-work",
    }
  );
}
