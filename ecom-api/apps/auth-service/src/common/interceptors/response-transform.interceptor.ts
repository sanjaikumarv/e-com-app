import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, type Observable } from 'rxjs';
import { RESPONSE_MESSAGE_KEY } from '../constants/auth.constants';
import type { ApiResponse } from '../interfaces/api-response.interface';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<unknown>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<unknown>> {
    const defaultMessage =
      this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'Success';

    return next.handle().pipe(
      map((payload: unknown): ApiResponse<unknown> => {
        if (isRecord(payload) && typeof payload.message === 'string') {
          if ('data' in payload && Object.keys(payload).length === 2) {
            return {
              message: payload.message,
              data: payload.data ?? null,
            };
          }

          const { message, ...rest } = payload;
          return {
            message,
            data: Object.keys(rest).length > 0 ? rest : null,
          };
        }

        return {
          message: defaultMessage,
          data: payload ?? null,
        };
      }),
    );
  }
}
