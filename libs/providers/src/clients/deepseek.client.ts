import { Injectable } from '@nestjs/common';
import { AIJobRequest, AIJobResponse, AIJobStatus } from '@rankforge/ai';
import { IAIClient } from '../interfaces/ai-client.interface';

@Injectable()
export class DeepSeekClient implements IAIClient {
  private readonly apiKey: string;
  private readonly apiBase: string;

  constructor(apiKey: string, apiBase = 'https://api.deepseek.com') {
    this.apiKey = apiKey;
    this.apiBase = apiBase;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBase}/v1/models`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error('[DeepSeek] Health check failed:', error);
      return false;
    }
  }

  async generateText(request: AIJobRequest): Promise<AIJobResponse> {
    const userPrompt = this.renderPrompt(request.prompt, request.variables);

    try {
      const response = await fetch(`${this.apiBase}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: userPrompt }],
          temperature: request.temperature ?? 0.7,
          max_tokens: request.maxTokens,
          top_p: request.topP,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`DeepSeek API error: ${error.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const output = data.choices[0].message.content;
      const inputTokens = data.usage.prompt_tokens;
      const outputTokens = data.usage.completion_tokens;

      return {
        id: data.id,
        status: AIJobStatus.COMPLETED,
        output,
        inputTokens,
        outputTokens,
        costUSD: this.calculateTokenCost(inputTokens, outputTokens),
        createdAt: new Date(),
        completedAt: new Date(),
      };
    } catch (error) {
      throw new Error(`DeepSeek generation failed: ${error.message}`);
    }
  }

  async streamText(
    request: AIJobRequest,
    onToken: (token: string) => void,
    onComplete: (response: AIJobResponse) => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    const userPrompt = this.renderPrompt(request.prompt, request.variables);

    try {
      const response = await fetch(`${this.apiBase}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: userPrompt }],
          temperature: request.temperature ?? 0.7,
          max_tokens: request.maxTokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        onError(new Error(`DeepSeek API error: ${error.error?.message || 'Unknown error'}`));
        return;
      }

      let fullContent = '';
      let inputTokens = 0;
      let outputTokens = 0;

      const reader = response.body?.getReader();
      if (!reader) {
        onError(new Error('No response body'));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim() || line.startsWith(':')) continue;

            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                continue;
              }

              try {
                const parsed = JSON.parse(data);
                const token = parsed.choices[0]?.delta?.content || '';
                if (token) {
                  fullContent += token;
                  onToken(token);
                }
                if (parsed.usage) {
                  inputTokens = parsed.usage.prompt_tokens;
                  outputTokens = parsed.usage.completion_tokens;
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        }

        onComplete({
          id: `deepseek-${Date.now()}`,
          status: AIJobStatus.COMPLETED,
          output: fullContent,
          inputTokens,
          outputTokens,
          costUSD: this.calculateTokenCost(inputTokens, outputTokens),
          createdAt: new Date(),
          completedAt: new Date(),
        });
      } catch (error) {
        onError(new Error(`Stream processing error: ${error.message}`));
      }
    } catch (error) {
      onError(new Error(`DeepSeek streaming failed: ${error.message}`));
    }
  }

  async estimateTokens(prompt: string): Promise<number> {
    // DeepSeek tokenization estimation
    return Math.ceil(prompt.length / 3.5); // Slightly different ratio
  }

  async calculateCost(inputTokens: number, outputTokens: number): Promise<number> {
    // DeepSeek pricing (cost-optimized)
    const inputCost = (inputTokens / 1000) * 0.0014; // $0.0014 per 1K input tokens
    const outputCost = (outputTokens / 1000) * 0.0042; // $0.0042 per 1K output tokens
    return inputCost + outputCost;
  }

  async getAvailableModels(): Promise<string[]> {
    return ['deepseek-chat'];
  }

  async getModelCapabilities(modelId: string): Promise<Record<string, boolean>> {
    const capabilities: Record<string, Record<string, boolean>> = {
      'deepseek-chat': {
        streaming: true,
        vision: false,
        functionCalling: true,
        reasoning: true,
      },
    };

    return capabilities[modelId] || {};
  }

  // Helper methods

  private renderPrompt(template: string, variables?: Record<string, any>): string {
    let result = template;
    if (variables) {
      Object.entries(variables).forEach(([key, value]) => {
        result = result.replace(`{{${key}}}`, String(value));
      });
    }
    return result;
  }

  private calculateTokenCost(inputTokens: number, outputTokens: number): number {
    const inputCost = (inputTokens / 1000) * 0.0014;
    const outputCost = (outputTokens / 1000) * 0.0042;
    return parseFloat((inputCost + outputCost).toFixed(6));
  }
}
