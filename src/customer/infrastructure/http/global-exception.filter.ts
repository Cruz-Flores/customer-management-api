import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

import { DomainError } from '../../domain/errors/domain-error';
import {
  ProblemDetail,
  ProblemDetailError,
  ProblemType,
} from './problem-detail';
import { mapDomainError } from './error-mapper';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const problem = this.buildProblemDetail(exception);

    response
      .setHeader('Content-Type', 'application/problem+json')
      .status(problem.status)
      .json(problem);
  }

  private buildProblemDetail(exception: unknown): ProblemDetail {
    if (exception instanceof DomainError) {
      return this.handleDomainError(exception);
    }

    if (exception instanceof HttpException) {
      return this.handleHttpException(exception);
    }

    return {
      type: ProblemType.InternalError,
      title: 'Internal Server Error',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      detail: 'An unexpected error occurred',
    };
  }

  private handleDomainError(exception: DomainError): ProblemDetail {
    const mapped = mapDomainError(exception);
    if (mapped) {
      return mapped;
    }

    return {
      type: ProblemType.DomainError,
      title: 'Domain Error',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      detail: exception.message,
    };
  }

  private handleHttpException(exception: HttpException): ProblemDetail {
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    if (typeof exceptionResponse !== 'object' || exceptionResponse === null) {
      return {
        type: ProblemType.InternalError,
        title: 'Internal Server Error',
        status,
        detail: exception.message,
      };
    }

    const responseObj = exceptionResponse as Record<string, unknown>;
    const rawMessage = responseObj['message'];

    if (Array.isArray(rawMessage)) {
      return this.handleValidationErrors(status, rawMessage as string[]);
    }

    return {
      type: ProblemType.InvalidParameter,
      title: 'Invalid Parameter',
      status,
      detail: typeof rawMessage === 'string' ? rawMessage : exception.message,
    };
  }

  private handleValidationErrors(
    status: number,
    messages: string[],
  ): ProblemDetail {
    const errors: ProblemDetailError[] = messages.map((msg) => ({
      message: msg,
    }));

    return {
      type: ProblemType.ValidationError,
      title: 'Validation Error',
      status,
      detail: 'The request body contains invalid fields',
      errors,
    };
  }
}
