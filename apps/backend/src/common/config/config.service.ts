import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  constructor(private configService: NestConfigService) {}

  get nodeEnv(): string {
    return this.configService.get('NODE_ENV', 'development');
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get port(): number {
    return this.configService.get('PORT', 3001);
  }

  get databaseUrl(): string {
    return this.configService.get('DATABASE_URL');
  }

  get redisUrl(): string {
    return this.configService.get('REDIS_URL', 'redis://localhost:6379');
  }

  get jwtSecret(): string {
    return this.configService.get('JWT_SECRET');
  }

  get jwtExpirationTime(): string {
    return this.configService.get('JWT_EXPIRATION_TIME', '15m');
  }

  get jwtRefreshSecret(): string {
    return this.configService.get('JWT_REFRESH_SECRET');
  }

  get jwtRefreshExpirationTime(): string {
    return this.configService.get('JWT_REFRESH_EXPIRATION_TIME', '7d');
  }

  get mailFrom(): string {
    return this.configService.get('MAIL_FROM', 'noreply@rankforge.io');
  }

  get emailVerificationUrl(): string {
    return this.configService.get('EMAIL_VERIFICATION_URL', 'http://localhost:3000/verify');
  }

  get passwordResetUrl(): string {
    return this.configService.get('PASSWORD_RESET_URL', 'http://localhost:3000/reset');
  }

  get frontendUrl(): string {
    return this.configService.get('FRONTEND_URL', 'http://localhost:3000');
  }

  get corsOrigins(): string[] {
    const origins = this.configService.get('CORS_ORIGINS', 'http://localhost:3000');
    return origins.split(',').map((origin) => origin.trim());
  }

  get logLevel(): string {
    return this.configService.get('LOG_LEVEL', this.isDevelopment ? 'debug' : 'info');
  }

  get rateLimitWindowMs(): number {
    return this.configService.get('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000);
  }

  get rateLimitMaxRequests(): number {
    return this.configService.get('RATE_LIMIT_MAX_REQUESTS', 100);
  }

  get bullQueueConfig() {
    return {
      redis: {
        url: this.redisUrl,
      },
    };
  }
}
