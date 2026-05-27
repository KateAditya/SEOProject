import { Injectable, Logger } from '@nestjs/common';
import { Response } from 'express';
import { StreamEvent, StreamEventType } from '@rankforge/ai';

@Injectable()
export class StreamingService {
  private readonly logger = new Logger(StreamingService.name);

  /**
   * Setup SSE stream for client
   */
  setupSSEStream(res: Response, jobId: string): void {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    this.logger.debug(`SSE stream setup for job: ${jobId}`);
  }

  /**
   * Send token via SSE
   */
  sendToken(res: Response, token: string, jobId: string): void {
    const event: StreamEvent = {
      type: StreamEventType.TOKEN,
      data: token,
      timestamp: new Date(),
    };

    res.write(`data: ${JSON.stringify(event)}\n\n`);
  }

  /**
   * Send status update via SSE
   */
  sendStatus(res: Response, status: string, metadata?: Record<string, any>): void {
    const event: StreamEvent = {
      type: StreamEventType.STATUS,
      data: status,
      metadata,
      timestamp: new Date(),
    };

    res.write(`data: ${JSON.stringify(event)}\n\n`);
  }

  /**
   * Send error via SSE
   */
  sendError(res: Response, error: string): void {
    const event: StreamEvent = {
      type: StreamEventType.ERROR,
      data: error,
      timestamp: new Date(),
    };

    res.write(`data: ${JSON.stringify(event)}\n\n`);
    res.write('data: [DONE]\n\n');
  }

  /**
   * Complete stream
   */
  completeStream(res: Response): void {
    const event: StreamEvent = {
      type: StreamEventType.COMPLETE,
      timestamp: new Date(),
    };

    res.write(`data: ${JSON.stringify(event)}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();

    this.logger.debug('Stream completed');
  }

  /**
   * Buffer and accumulate tokens
   */
  bufferTokens(tokens: string[]): string {
    return tokens.join('');
  }

  /**
   * Check stream health
   */
  isStreamHealthy(res: Response): boolean {
    return !res.writableEnded;
  }
}
