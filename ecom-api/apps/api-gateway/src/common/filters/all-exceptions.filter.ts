import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { TimeoutError } from 'rxjs';

interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  data: null;
  path: string;
  method: string;
  timestamp: string;
}

interface RpcErrorShape {
  statusCode?: unknown;
  error?: unknown;
  message?: unknown;
  code?: unknown;
}

function isRpcErrorObject(value: unknown): value is RpcErrorShape {
  return typeof value === 'object' && value !== null;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let error = 'Internal Server Error';
    let message: string | string[] = 'An unexpected error occurred';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        error = HttpStatus[statusCode] ?? exception.name;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const res = exceptionResponse as {
          message?: string | string[];
          error?: string;
        };
        message = res.message ?? exception.message;
        error = res.error ?? HttpStatus[statusCode] ?? exception.name;
      } else {
        message = exception.message;
        error = HttpStatus[statusCode] ?? exception.name;
      }
    } else if (exception instanceof TimeoutError) {
      statusCode = HttpStatus.GATEWAY_TIMEOUT;
      error = 'Gateway Timeout';
      message = 'Upstream microservice timed out';
    } else if (isRpcErrorObject(exception)) {
      if (exception.code === 'ECONNREFUSED') {
        statusCode = HttpStatus.SERVICE_UNAVAILABLE;
        error = 'Service Unavailable';
        message = 'Upstream microservice is unavailable';
      } else if (typeof exception.statusCode === 'number') {
        statusCode = exception.statusCode;
        error =
          typeof exception.error === 'string'
            ? exception.error
            : (HttpStatus[statusCode] ?? 'Error');
        message =
          typeof exception.message === 'string' ||
          Array.isArray(exception.message)
            ? (exception.message as string | string[])
            : 'Upstream microservice error';
      } else if (exception instanceof Error) {
        this.logger.error(
          `${request.method} ${request.url} - ${exception.message}`,
          exception.stack,
        );
      }
    } else {
      this.logger.error(
        `${request.method} ${request.url} - Unknown exception`,
        String(exception),
      );
    }

    const body: ErrorResponseBody = {
      statusCode,
      error,
      message,
      data: null,
      path: request.originalUrl ?? request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }
}
