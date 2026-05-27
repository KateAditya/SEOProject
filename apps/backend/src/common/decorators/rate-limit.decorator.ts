import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rateLimit';

export interface RateLimitMetadata {
  windowMs: number;
  maxRequests: number;
}

export const RateLimit = (metadata: RateLimitMetadata) =>
  SetMetadata(RATE_LIMIT_KEY, metadata);
