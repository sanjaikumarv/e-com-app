import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../constants/auth.constants';
import type { ApiResponse } from '../interfaces/authenticated-user.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  constructor(private readonly reflector: Reflector = new Reflector()) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    if (context.getType() !== 'http') {
      return next.handle() as unknown as Observable<ApiResponse<T>>;
    }

    const customMessage = this.reflector.getAllAndOverride<string>(
      RESPONSE_MESSAGE_KEY,
      [context.getHandler(), context.getClass()],
    );

    return next.handle().pipe(
      map((res: unknown) => {
        if (
          res &&
          typeof res === 'object' &&
          'data' in res &&
          'message' in res
        ) {
          const typed = res as {
            success?: boolean;
            message: string;
            data: T;
          };
          return {
            success: typed.success ?? true,
            message: customMessage ?? typed.message,
            data: typed.data,
          };
        }

        if (res && typeof res === 'object' && 'message' in res) {
          const { message, ...rest } = res as {
            message: string;
            [key: string]: unknown;
          };
          const hasDataKeys = Object.keys(rest).length > 0;
          return {
            success: true,
            message: customMessage ?? message,
            data: (hasDataKeys ? rest : null) as T,
          };
        }

        return {
          success: true,
          message: customMessage ?? 'Success',
          data: res as T,
        };
      }),
    );
  }
}
