import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;
  private isConnected = false;

  async onModuleInit() {
    try {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
      });

      this.client.on('error', (err) => console.error('Redis Error:', err));
      this.client.on('connect', () => console.log('✓ Redis connected'));

      await this.client.connect();
      this.isConnected = true;
    } catch (error) {
      console.warn(
        '⚠️  Redis not available. Features requiring Redis will be limited.',
        error instanceof Error ? error.message : '',
      );
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.client.disconnect();
    }
  }

  getClient(): RedisClientType | null {
    return this.isConnected ? this.client : null;
  }

  async set(key: string, value: string, expiresIn?: number): Promise<void> {
    if (!this.isConnected) return;
    if (expiresIn) {
      await this.client.setEx(key, expiresIn, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.isConnected) return null;
    return await this.client.get(key);
  }

  async del(key: string): Promise<void> {
    if (!this.isConnected) return;
    await this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isConnected) return false;
    return (await this.client.exists(key)) > 0;
  }
}
