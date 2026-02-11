import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

import { DomainError } from '../../customer/domain/errors/domain-error';
import { mapDomainError } from '../../customer/infrastructure/http/error-mapper';

/**
 * Standardized error response structure
 */
export interface ErrorResponse {
  statusCode: number;
  code: string;
  message: string | string[];
  type: string;
  timestamp: string;
  path?: string;
}

/**
 * Global exception filter that handles all types of exceptions
 * and returns a standardized error response format
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly mockTypeUrl = 'https://api.example.com/errors';

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request.url);

    // Log the error for debugging
    this.logger.error(
      `Exception caught: ${errorResponse.code}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown, path: string): ErrorResponse {
    // Handle Domain Errors
    if (exception instanceof DomainError) {
      const mapped = mapDomainError(exception);
      if (mapped) {
        return {
          statusCode: mapped.status,
          code: mapped.code,
          message: mapped.message,
          type: `${this.mockTypeUrl}/${mapped.code.toLowerCase().replace(/_/g, '-')}`,
          timestamp: new Date().toISOString(),
          path,
        };
      }
      // If not mapped, treat as internal server error
      return this.createErrorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'DOMAIN_ERROR',
        exception.message,
        path,
      );
    }

    // Handle HTTP Exceptions (including validation errors from class-validator)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Handle validation errors from class-validator
      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
      ) {
        const responseObj = exceptionResponse as { message: string | string[] };
        const message = responseObj.message;
        return this.createErrorResponse(
          status,
          this.getErrorCode(status),
          message,
          path,
        );
      }

      return this.createErrorResponse(
        status,
        this.getErrorCode(status),
        exception.message,
        path,
      );
    }

    // Handle generic Error instances
    if (exception instanceof Error) {
      return this.createErrorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'INTERNAL_SERVER_ERROR',
        exception.message,
        path,
      );
    }

    // Handle unknown exceptions
    return this.createErrorResponse(
      HttpStatus.INTERNAL_SERVER_ERROR,
      'UNKNOWN_ERROR',
      'An unexpected error occurred',
      path,
    );
  }

  private createErrorResponse(
    statusCode: number,
    code: string,
    message: string | string[],
    path: string,
  ): ErrorResponse {
    return {
      statusCode,
      code,
      message,
      type: `${this.mockTypeUrl}/${code.toLowerCase().replace(/_/g, '-')}`,
      timestamp: new Date().toISOString(),
      path,
    };
  }

  private getErrorCode(status: number): string {
    const codeMap: Record<number, string> = {
      [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
      [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
      [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
      [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
      [HttpStatus.METHOD_NOT_ALLOWED]: 'METHOD_NOT_ALLOWED',
      [HttpStatus.CONFLICT]: 'CONFLICT',
      [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE_ENTITY',
      [HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_SERVER_ERROR',
      [HttpStatus.BAD_GATEWAY]: 'BAD_GATEWAY',
      [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICE_UNAVAILABLE',
    };

    return codeMap[status] || 'HTTP_EXCEPTION';
  }
}
