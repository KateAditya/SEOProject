import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpException');

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse: any = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: ctx.getRequest().url,
    };

    if (typeof exceptionResponse === 'object') {
      errorResponse.message =
        (exceptionResponse as any).message || exception.message;
      errorResponse.error = (exceptionResponse as any).error;

      if ((exceptionResponse as any).errors) {
        errorResponse.errors = (exceptionResponse as any).errors;
      }
    } else {
      errorResponse.message = exceptionResponse;
    }

    // Log errors
    if (status >= 500) {
      this.logger.error(
        `HTTP Exception: ${exception.message}`,
        exception.stack,
      );
    } else {
      this.logger.warn(`HTTP Exception: ${exception.message}`);
    }

    response.status(status).json(errorResponse);
  }
}
