import { AIJobRequest, AIJobResponse, TokenUsage, StreamEvent } from '@rankforge/ai';

export interface IAIClient {
  /**
   * Test provider connectivity
   */
  healthCheck(): Promise<boolean>;

  /**
   * Execute a simple text generation request
   */
  generateText(request: AIJobRequest): Promise<AIJobResponse>;

  /**
   * Stream text generation with token-by-token delivery
   */
  streamText(
    request: AIJobRequest,
    onToken: (token: string) => void,
    onComplete: (response: AIJobResponse) => void,
    onError: (error: Error) => void,
  ): Promise<void>;

  /**
   * Estimate tokens for a prompt before execution
   */
  estimateTokens(prompt: string): Promise<number>;

  /**
   * Calculate cost for a prompt
   */
  calculateCost(inputTokens: number, outputTokens: number): Promise<number>;

  /**
   * Get available models from provider
   */
  getAvailableModels(): Promise<string[]>;

  /**
   * Get model capabilities
   */
  getModelCapabilities(modelId: string): Promise<Record<string, boolean>>;
}
