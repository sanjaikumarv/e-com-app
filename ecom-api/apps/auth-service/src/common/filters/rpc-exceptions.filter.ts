import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type RpcExceptionFilter,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { throwError, type Observable } from 'rxjs';
import { Prisma } from '../../generated/prisma/client';

export interface SerializedRpcError {
  statusCode: number;
  error: string;
  message: string | string[];
}

@Catch()
export class RpcExceptionsFilter implements RpcExceptionFilter<unknown> {
  private readonly logger = new Logger(RpcExceptionsFilter.name);

  catch(exception: unknown): Observable<never> {
    if (exception instanceof RpcException) {
      return throwError(() => exception);
    }

    let payload: SerializedRpcError = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    };

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        payload = {
          statusCode,
          error: HttpStatus[statusCode] ?? exception.name,
          message: exceptionResponse,
        };
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const res = exceptionResponse as {
          message?: string | string[];
          error?: string;
        };
        payload = {
          statusCode,
          error: res.error ?? HttpStatus[statusCode] ?? exception.name,
          message: res.message ?? exception.message,
        };
      } else {
        payload = {
          statusCode,
          error: HttpStatus[statusCode] ?? exception.name,
          message: exception.message,
        };
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      payload = this.mapPrismaError(exception);
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      payload = {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'Invalid database query parameters',
      };
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error('Unknown RPC exception', String(exception));
    }

    return throwError(() => new RpcException(payload));
  }

  private mapPrismaError(
    error: Prisma.PrismaClientKnownRequestError,
  ): SerializedRpcError {
    switch (error.code) {
      case 'P2002': {
        const target = error.meta?.target;
        const fields = Array.isArray(target)
          ? target.join(', ')
          : typeof target === 'string'
            ? target
            : 'field';
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: `A record with this ${fields} already exists`,
        };
      }
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          error: 'Not Found',
          message: 'Requested record was not found',
        };
      case 'P2003':
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Invalid reference to a related record',
        };
      case 'P2023':
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Malformed identifier or column data',
        };
      default:
        this.logger.error(
          `Unhandled Prisma error (${error.code}): ${error.message}`,
          error.stack,
        );
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'A database error occurred',
        };
    }
  }
}
