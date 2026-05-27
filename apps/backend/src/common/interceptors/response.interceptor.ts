import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode;

        // If response is already formatted or is an error response, return as is
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        return {
          success: statusCode >= 200 && statusCode < 300,
          data: data || null,
          timestamp: new Date().toISOString(),
        } as ApiResponse;
      }),
    );
  }
}
