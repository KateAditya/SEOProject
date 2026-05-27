import { Injectable, Logger } from '@nestjs/common';
import {
  AIProviderType,
  AIJobType,
  SelectionCriteria,
  ModelSelectionContext,
  SelectedModel,
} from '@rankforge/ai';
import { PrismaService } from '../../../common/prisma/prisma.service';

@Injectable()
export class AIRouterService {
  private readonly logger = new Logger(AIRouterService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Intelligently select the optimal AI provider and model
   */
  async selectOptimalModel(context: ModelSelectionContext): Promise<SelectedModel> {
    this.logger.debug(`Selecting model for job type: ${context.jobType}`, context);

    // Get active providers and their health status
    const providers = await this.getHealthyProviders();
    if (providers.length === 0) {
      throw new Error('No healthy AI providers available');
    }

    // Map job type to preferred provider
    const primaryProvider = this.getPreferredProviderForJobType(context.jobType);
    
    // Get available models from providers
    const providerModels = await this.getAvailableModelsPerProvider(providers);

    // Apply selection criteria
    const selection = this.applySelectionCriteria(
      primaryProvider,
      providers,
      providerModels,
      context,
    );

    // Build fallback chain
    const fallbackChain = this.buildFallbackChain(primaryProvider, providers, context);

    const result: SelectedModel = {
      provider: selection.provider,
      model: selection.model,
      estimatedCost: selection.estimatedCost,
      fallbackChain,
      reasoning: selection.reasoning,
    };

    this.logger.debug('Model selection result:', result);
    return result;
  }

  /**
   * Get healthy AI providers sorted by latency
   */
  private async getHealthyProviders(): Promise<AIProviderType[]> {
    // In production, this would query AIProviderHealth table
    // For now, return all providers (actual health check would happen at runtime)
    const providers = [AIProviderType.OPENAI, AIProviderType.ANTHROPIC, AIProviderType.DEEPSEEK];

    // Filter out unhealthy providers (in production)
    // const health = await this.prisma.aIProviderHealth.findMany({
    //   where: { isHealthy: true },
    //   orderBy: { responseTimeMs: 'asc' },
    // });
    // return health.map(h => h.providerId);

    return providers;
  }

  /**
   * Get available models per provider
   */
  private async getAvailableModelsPerProvider(
    providers: AIProviderType[],
  ): Promise<Map<AIProviderType, string[]>> {
    const models = new Map<AIProviderType, string[]>();

    // Default model configurations
    models.set(AIProviderType.OPENAI, ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo']);
    models.set(AIProviderType.ANTHROPIC, ['claude-3-opus-20240229', 'claude-3-sonnet-20240229']);
    models.set(AIProviderType.DEEPSEEK, ['deepseek-chat']);

    return models;
  }

  /**
   * Get preferred provider for job type
   */
  private getPreferredProviderForJobType(jobType: AIJobType): AIProviderType {
    switch (jobType) {
      case AIJobType.TEXT_GENERATION:
      case AIJobType.OPTIMIZATION:
        return AIProviderType.OPENAI; // Best for semantic writing and optimization
      
      case AIJobType.REASONING:
      case AIJobType.ANALYSIS:
        return AIProviderType.ANTHROPIC; // Best for deep reasoning
      
      case AIJobType.CUSTOM:
      default:
        return AIProviderType.DEEPSEEK; // Cost-optimized for custom tasks
    }
  }

  /**
   * Apply selection criteria to choose optimal provider/model
   */
  private applySelectionCriteria(
    primaryProvider: AIProviderType,
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ): { provider: AIProviderType; model: string; estimatedCost: number; reasoning: string } {
    const criteria = context.criteria || SelectionCriteria.BALANCED;

    // If preferred provider specified, use it
    if (context.preferredProvider && providers.includes(context.preferredProvider)) {
      const models = providerModels.get(context.preferredProvider) || [];
      return {
        provider: context.preferredProvider,
        model: context.preferredModel || models[0],
        estimatedCost: this.estimateCost(context.preferredProvider, context.estimatedTokens),
        reasoning: 'User-specified provider',
      };
    }

    // Apply selection criteria
    switch (criteria) {
      case SelectionCriteria.COST:
        return this.selectByLowestCost(providers, providerModels, context);

      case SelectionCriteria.LATENCY:
        return this.selectByLowestLatency(providers, providerModels, context);

      case SelectionCriteria.TOKENS:
        return this.selectByTokenEfficiency(providers, providerModels, context);

      case SelectionCriteria.QUALITY:
        return this.selectByHighestQuality(providers, providerModels, context);

      case SelectionCriteria.BALANCED:
      default:
        return this.selectBalanced(primaryProvider, providers, providerModels, context);
    }
  }

  /**
   * Select model with lowest cost
   */
  private selectByLowestCost(
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ) {
    let bestProvider = providers[0];
    let bestCost = Infinity;
    let reason = 'Cost optimization';

    for (const provider of providers) {
      const cost = this.estimateCost(provider, context.estimatedTokens);
      if (cost < bestCost) {
        bestCost = cost;
        bestProvider = provider;
      }
    }

    return {
      provider: bestProvider,
      model: (providerModels.get(bestProvider) || [])[0],
      estimatedCost: bestCost,
      reasoning: reason,
    };
  }

  /**
   * Select model with lowest latency
   */
  private selectByLowestLatency(
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ) {
    // In production, query AIProviderHealth for actual latency
    const latency = new Map<AIProviderType, number>([
      [AIProviderType.OPENAI, 800],
      [AIProviderType.ANTHROPIC, 1200],
      [AIProviderType.DEEPSEEK, 600],
    ]);

    let bestProvider = providers[0];
    let bestLatency = Infinity;

    for (const provider of providers) {
      const lat = latency.get(provider) || Infinity;
      if (lat < bestLatency) {
        bestLatency = lat;
        bestProvider = provider;
      }
    }

    return {
      provider: bestProvider,
      model: (providerModels.get(bestProvider) || [])[0],
      estimatedCost: this.estimateCost(bestProvider, context.estimatedTokens),
      reasoning: 'Latency optimization',
    };
  }

  /**
   * Select model by token efficiency
   */
  private selectByTokenEfficiency(
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ) {
    // Prefer models with better token efficiency
    const selected = this.selectBalanced(
      AIProviderType.DEEPSEEK,
      providers,
      providerModels,
      context,
    );
    selected.reasoning = 'Token efficiency optimization';
    return selected;
  }

  /**
   * Select model by highest quality
   */
  private selectByHighestQuality(
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ) {
    // Prefer OpenAI/Anthropic for quality
    const qualityOrder = [AIProviderType.OPENAI, AIProviderType.ANTHROPIC, AIProviderType.DEEPSEEK];
    
    for (const provider of qualityOrder) {
      if (providers.includes(provider)) {
        const models = providerModels.get(provider) || [];
        return {
          provider,
          model: models[0], // Highest tier model
          estimatedCost: this.estimateCost(provider, context.estimatedTokens),
          reasoning: 'Quality optimization',
        };
      }
    }

    // Fallback
    return {
      provider: providers[0],
      model: (providerModels.get(providers[0]) || [])[0],
      estimatedCost: this.estimateCost(providers[0], context.estimatedTokens),
      reasoning: 'Quality optimization (fallback)',
    };
  }

  /**
   * Balanced selection
   */
  private selectBalanced(
    primaryProvider: AIProviderType,
    providers: AIProviderType[],
    providerModels: Map<AIProviderType, string[]>,
    context: ModelSelectionContext,
  ) {
    // Use primary provider if available
    if (providers.includes(primaryProvider)) {
      const models = providerModels.get(primaryProvider) || [];
      return {
        provider: primaryProvider,
        model: models[0],
        estimatedCost: this.estimateCost(primaryProvider, context.estimatedTokens),
        reasoning: `Balanced selection for ${context.jobType}`,
      };
    }

    // Fallback to first available
    return {
      provider: providers[0],
      model: (providerModels.get(providers[0]) || [])[0],
      estimatedCost: this.estimateCost(providers[0], context.estimatedTokens),
      reasoning: 'Balanced selection (fallback)',
    };
  }

  /**
   * Build fallback provider chain
   */
  private buildFallbackChain(
    primaryProvider: AIProviderType,
    providers: AIProviderType[],
    context: ModelSelectionContext,
  ) {
    const chain: Array<{ provider: AIProviderType; model: string }> = [];
    
    const providerOrder = [
      primaryProvider,
      ...providers.filter(p => p !== primaryProvider),
    ];

    // Default models per provider
    const defaultModels = {
      [AIProviderType.OPENAI]: 'gpt-4-turbo',
      [AIProviderType.ANTHROPIC]: 'claude-3-opus-20240229',
      [AIProviderType.DEEPSEEK]: 'deepseek-chat',
    };

    for (const provider of providerOrder) {
      if (providers.includes(provider)) {
        chain.push({
          provider,
          model: defaultModels[provider],
        });
      }
    }

    return chain;
  }

  /**
   * Estimate cost for provider
   */
  private estimateCost(provider: AIProviderType, estimatedTokens?: number): number {
    const tokens = estimatedTokens || 1000;
    
    // Rough estimates for 1000 tokens
    const costPerProvider = {
      [AIProviderType.OPENAI]: 0.015, // ~$0.015 for 1K tokens
      [AIProviderType.ANTHROPIC]: 0.018, // ~$0.018 for 1K tokens
      [AIProviderType.DEEPSEEK]: 0.003, // ~$0.003 for 1K tokens (most cost-effective)
    };

    const baseCost = costPerProvider[provider] || 0.01;
    return (tokens / 1000) * baseCost;
  }

  /**
   * Check if provider/model combination can handle required capabilities
   */
  async canHandleCapabilities(
    provider: AIProviderType,
    model: string,
    requiredCapabilities: string[],
  ): Promise<boolean> {
    // In production, query AIModel table for actual capabilities
    const capabilities = {
      [AIProviderType.OPENAI]: {
        'gpt-4-turbo': ['streaming', 'vision', 'function_calling', 'json_mode'],
        'gpt-4': ['streaming', 'vision', 'function_calling'],
        'gpt-3.5-turbo': ['streaming', 'function_calling'],
      },
      [AIProviderType.ANTHROPIC]: {
        'claude-3-opus-20240229': ['streaming', 'vision', 'reasoning'],
        'claude-3-sonnet-20240229': ['streaming', 'vision'],
      },
      [AIProviderType.DEEPSEEK]: {
        'deepseek-chat': ['streaming', 'reasoning'],
      },
    };

    const modelCapabilities = capabilities[provider]?.[model] || [];
    return requiredCapabilities.every(cap => modelCapabilities.includes(cap));
  }
}
