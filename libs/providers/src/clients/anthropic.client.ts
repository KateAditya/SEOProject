import { Injectable } from '@nestjs/common';
import { AIJobRequest, AIJobResponse, AIJobStatus } from '@rankforge/ai';
import { IAIClient } from '../interfaces/ai-client.interface';

@Injectable()
export class AnthropicClient implements IAIClient {
  private readonly apiKey: string;
  private readonly apiBase: string;

  constructor(apiKey: string, apiBase = 'https://api.anthropic.com') {
    this.apiKey = apiKey;
    this.apiBase = apiBase;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBase}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-opus-20240229',
          max_tokens: 1,
          messages: [{ role: 'user', content: 'test' }],
        }),
      });
      return response.status === 200 || response.status === 400; // 400 is expected for test
    } catch (error) {
      console.error('[Anthropic] Health check failed:', error);
      return false;
    }
  }

  async generateText(request: AIJobRequest): Promise<AIJobResponse> {
    const userPrompt = this.renderPrompt(request.prompt, request.variables);

    try {
      const response = await fetch(`${this.apiBase}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-opus-20240229',
          max_tokens: request.maxTokens || 1024,
          temperature: request.temperature ?? 0.7,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Anthropic API error: ${error.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const output = data.content[0].text;
      const inputTokens = data.usage.input_tokens;
      const outputTokens = data.usage.output_tokens;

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
      throw new Error(`Anthropic generation failed: ${error.message}`);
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
      const response = await fetch(`${this.apiBase}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-opus-20240229',
          max_tokens: request.maxTokens || 1024,
          temperature: request.temperature ?? 0.7,
          stream: true,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        onError(new Error(`Anthropic API error: ${error.error?.message || 'Unknown error'}`));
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

              try {
                const parsed = JSON.parse(data);

                if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
                  const token = parsed.delta.text || '';
                  if (token) {
                    fullContent += token;
                    onToken(token);
                  }
                } else if (parsed.type === 'message_delta' && parsed.usage) {
                  outputTokens = parsed.usage.output_tokens;
                } else if (parsed.type === 'message_start' && parsed.message?.usage) {
                  inputTokens = parsed.message.usage.input_tokens;
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        }

        onComplete({
          id: `anthropic-${Date.now()}`,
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
      onError(new Error(`Anthropic streaming failed: ${error.message}`));
    }
  }

  async estimateTokens(prompt: string): Promise<number> {
    // Anthropic uses same tokenization as OpenAI for estimation
    return Math.ceil(prompt.length / 4);
  }

  async calculateCost(inputTokens: number, outputTokens: number): Promise<number> {
    // Claude 3 Opus pricing
    const inputCost = (inputTokens / 1000) * 0.015; // $0.015 per 1K input tokens
    const outputCost = (outputTokens / 1000) * 0.075; // $0.075 per 1K output tokens
    return inputCost + outputCost;
  }

  async getAvailableModels(): Promise<string[]> {
    return ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'];
  }

  async getModelCapabilities(modelId: string): Promise<Record<string, boolean>> {
    const capabilities: Record<string, Record<string, boolean>> = {
      'claude-3-opus-20240229': {
        streaming: true,
        vision: true,
        functionCalling: false,
        reasoning: true,
      },
      'claude-3-sonnet-20240229': {
        streaming: true,
        vision: true,
        functionCalling: false,
        reasoning: true,
      },
      'claude-3-haiku-20240307': {
        streaming: true,
        vision: true,
        functionCalling: false,
        reasoning: false,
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
    const inputCost = (inputTokens / 1000) * 0.015;
    const outputCost = (outputTokens / 1000) * 0.075;
    return parseFloat((inputCost + outputCost).toFixed(6));
  }
}
