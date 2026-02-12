import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

import { DomainError } from '../../domain/errors/domain-error';
import { mapDomainError } from './error-mapper';
import {
  ProblemDetail,
  ProblemDetailError,
  ProblemType,
} from './problem-detail';

type StatusMapping = { type: ProblemType; title: string };

const STATUS_CODE_MAP: Record<number, StatusMapping> = {
  [HttpStatus.BAD_REQUEST]: {
    type: ProblemType.InvalidParameter,
    title: 'Bad Request',
  },
  [HttpStatus.UNAUTHORIZED]: {
    type: ProblemType.Unauthorized,
    title: 'Unauthorized',
  },
  [HttpStatus.FORBIDDEN]: {
    type: ProblemType.Forbidden,
    title: 'Forbidden',
  },
  [HttpStatus.NOT_FOUND]: {
    type: ProblemType.ResourceNotFound,
    title: 'Resource Not Found',
  },
  [HttpStatus.CONFLICT]: {
    type: ProblemType.Conflict,
    title: 'Conflict',
  },
  [HttpStatus.UNPROCESSABLE_ENTITY]: {
    type: ProblemType.ValidationError,
    title: 'Validation Error',
  },
  [HttpStatus.TOO_MANY_REQUESTS]: {
    type: ProblemType.TooManyRequests,
    title: 'Too Many Requests',
  },
  [HttpStatus.INTERNAL_SERVER_ERROR]: {
    type: ProblemType.InternalError,
    title: 'Internal Server Error',
  },
  [HttpStatus.SERVICE_UNAVAILABLE]: {
    type: ProblemType.ServiceUnavailable,
    title: 'Service Unavailable',
  },
};

function resolveStatusMapping(status: number): StatusMapping {
  const mapped = STATUS_CODE_MAP[status];
  if (mapped) {
    return mapped;
  }

  if (status >= 400 && status < 500) {
    return { type: ProblemType.ClientError, title: 'Client Error' };
  }

  if (status >= 500 && status < 600) {
    return { type: ProblemType.ServerError, title: 'Server Error' };
  }

  return { type: ProblemType.InternalError, title: 'Internal Server Error' };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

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

    this.logger.error(exception);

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

    this.logger.error(exception);

    return {
      type: ProblemType.DomainError,
      title: 'Domain Error',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      detail: 'An unexpected error occurred',
    };
  }

  private handleHttpException(exception: HttpException): ProblemDetail {
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    const { type, title } = resolveStatusMapping(status);

    if (typeof exceptionResponse !== 'object' || exceptionResponse === null) {
      return { type, title, status, detail: exception.message };
    }

    const responseObj = exceptionResponse as Record<string, unknown>;
    const rawMessage = responseObj['message'];

    if (Array.isArray(rawMessage)) {
      return this.handleValidationErrors(status, rawMessage as string[]);
    }

    return {
      type,
      title,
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
