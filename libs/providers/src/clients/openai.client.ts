import { Injectable } from '@nestjs/common';
import { AIJobRequest, AIJobResponse, AIJobStatus, TokenUsage } from '@rankforge/ai';
import { IAIClient } from '../interfaces/ai-client.interface';

@Injectable()
export class OpenAIClient implements IAIClient {
  private readonly apiKey: string;
  private readonly apiBase: string;
  private readonly organizationId?: string;

  constructor(apiKey: string, apiBase = 'https://api.openai.com/v1', organizationId?: string) {
    this.apiKey = apiKey;
    this.apiBase = apiBase;
    this.organizationId = organizationId;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBase}/models`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          ...(this.organizationId && { 'OpenAI-Organization': this.organizationId }),
        },
      });
      return response.ok;
    } catch (error) {
      console.error('[OpenAI] Health check failed:', error);
      return false;
    }
  }

  async generateText(request: AIJobRequest): Promise<AIJobResponse> {
    const systemPrompt = 'You are a helpful assistant.';
    const userPrompt = this.renderPrompt(request.prompt, request.variables);

    try {
      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          ...(this.organizationId && { 'OpenAI-Organization': this.organizationId }),
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: request.temperature ?? 0.7,
          max_tokens: request.maxTokens,
          top_p: request.topP,
          frequency_penalty: request.frequencyPenalty,
          presence_penalty: request.presencePenalty,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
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
      throw new Error(`OpenAI generation failed: ${error.message}`);
    }
  }

  async streamText(
    request: AIJobRequest,
    onToken: (token: string) => void,
    onComplete: (response: AIJobResponse) => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    const systemPrompt = 'You are a helpful assistant.';
    const userPrompt = this.renderPrompt(request.prompt, request.variables);

    try {
      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          ...(this.organizationId && { 'OpenAI-Organization': this.organizationId }),
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: request.temperature ?? 0.7,
          max_tokens: request.maxTokens,
          top_p: request.topP,
          stream: true,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        onError(new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`));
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
                // Ignore parse errors for incomplete JSON
              }
            }
          }
        }

        onComplete({
          id: `openai-${Date.now()}`,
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
      onError(new Error(`OpenAI streaming failed: ${error.message}`));
    }
  }

  async estimateTokens(prompt: string): Promise<number> {
    // Approximate: ~1 token per 4 characters for English
    return Math.ceil(prompt.length / 4);
  }

  async calculateCost(inputTokens: number, outputTokens: number): Promise<number> {
    // GPT-4 Turbo pricing (as of 2024)
    const inputCost = (inputTokens / 1000) * 0.01; // $0.01 per 1K input tokens
    const outputCost = (outputTokens / 1000) * 0.03; // $0.03 per 1K output tokens
    return inputCost + outputCost;
  }

  async getAvailableModels(): Promise<string[]> {
    return ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'];
  }

  async getModelCapabilities(modelId: string): Promise<Record<string, boolean>> {
    const capabilities: Record<string, Record<string, boolean>> = {
      'gpt-4-turbo': {
        streaming: true,
        vision: true,
        functionCalling: true,
        jsonMode: true,
      },
      'gpt-4': {
        streaming: true,
        vision: true,
        functionCalling: true,
        jsonMode: false,
      },
      'gpt-3.5-turbo': {
        streaming: true,
        vision: false,
        functionCalling: true,
        jsonMode: false,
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
    const inputCost = (inputTokens / 1000) * 0.01;
    const outputCost = (outputTokens / 1000) * 0.03;
    return parseFloat((inputCost + outputCost).toFixed(6));
  }
}
