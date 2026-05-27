import { Injectable, Logger } from '@nestjs/common';
import { AIProviderType } from '@rankforge/ai';
import { IAIClient } from '../interfaces/ai-client.interface';
import { OpenAIClient } from '../clients/openai.client';
import { AnthropicClient } from '../clients/anthropic.client';
import { DeepSeekClient } from '../clients/deepseek.client';

export interface ProviderCredentials {
  apiKey: string;
  apiBaseUrl?: string;
  organizationId?: string;
}

@Injectable()
export class AIClientFactory {
  private readonly logger = new Logger(AIClientFactory.name);
  private clients = new Map<string, IAIClient>();

  /**
   * Create an AI client for the specified provider
   */
  createClient(provider: AIProviderType, credentials: ProviderCredentials): IAIClient {
    const cacheKey = `${provider}-${credentials.apiKey.substring(0, 8)}`;

    // Return cached client if available
    if (this.clients.has(cacheKey)) {
      return this.clients.get(cacheKey)!;
    }

    let client: IAIClient;

    switch (provider) {
      case AIProviderType.OPENAI:
        client = new OpenAIClient(credentials.apiKey, credentials.apiBaseUrl, credentials.organizationId);
        break;

      case AIProviderType.ANTHROPIC:
        client = new AnthropicClient(credentials.apiKey, credentials.apiBaseUrl);
        break;

      case AIProviderType.DEEPSEEK:
        client = new DeepSeekClient(credentials.apiKey, credentials.apiBaseUrl);
        break;

      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }

    // Cache the client
    this.clients.set(cacheKey, client);
    this.logger.debug(`Created client for provider: ${provider}`);

    return client;
  }

  /**
   * Get cached client
   */
  getClient(provider: AIProviderType, credentials: ProviderCredentials): IAIClient | undefined {
    const cacheKey = `${provider}-${credentials.apiKey.substring(0, 8)}`;
    return this.clients.get(cacheKey);
  }

  /**
   * Clear all cached clients
   */
  clearCache(): void {
    this.clients.clear();
    this.logger.debug('Cleared all cached clients');
  }

  /**
   * Clear specific provider clients
   */
  clearProviderCache(provider: AIProviderType): void {
    const keysToDelete: string[] = [];
    for (const key of this.clients.keys()) {
      if (key.startsWith(provider)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach(key => this.clients.delete(key));
    this.logger.debug(`Cleared cache for provider: ${provider}`);
  }

  /**
   * Get supported providers
   */
  getSupportedProviders(): AIProviderType[] {
    return [AIProviderType.OPENAI, AIProviderType.ANTHROPIC, AIProviderType.DEEPSEEK];
  }
}
