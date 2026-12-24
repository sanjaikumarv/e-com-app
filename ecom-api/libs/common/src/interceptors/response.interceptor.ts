import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { ApiResponse } from '../interfaces/authenticated-user.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    if (context.getType() !== 'http') {
      return next.handle() as unknown as Observable<ApiResponse<T>>;
    }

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
            message: typed.message,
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
            message,
            data: (hasDataKeys ? rest : null) as T,
          };
        }

        return {
          success: true,
          message: 'Success',
          data: res as T,
        };
      }),
    );
  }
}
