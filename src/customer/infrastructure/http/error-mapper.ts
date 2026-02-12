import { HttpStatus } from '@nestjs/common';

import { CustomerNotFoundException } from '../../domain/exceptions/customer-not-found.exception';
import { DomainError } from '../../domain/errors/domain-error';
import { EmailAlreadyTakenException } from '../../domain/exceptions/email-already-taken.exception';
import { InvalidIdException } from '../../domain/exceptions/invalid-id.exception';
import { InvalidValueObjectException } from '../../domain/exceptions/invalid-value-object.exception';
import { ProblemDetail, ProblemType } from './problem-detail';

type DomainErrorMapping = {
  status: number;
  type: ProblemType;
  title: string;
};

export function mapDomainError(error: DomainError): ProblemDetail | null {
  const errorMap: Record<string, DomainErrorMapping> = {
    [CustomerNotFoundException.name]: {
      status: HttpStatus.NOT_FOUND,
      type: ProblemType.ResourceNotFound,
      title: 'Resource Not Found',
    },
    [EmailAlreadyTakenException.name]: {
      status: HttpStatus.CONFLICT,
      type: ProblemType.Conflict,
      title: 'Conflict',
    },
    [InvalidIdException.name]: {
      status: HttpStatus.BAD_REQUEST,
      type: ProblemType.InvalidParameter,
      title: 'Invalid Parameter',
    },
    [InvalidValueObjectException.name]: {
      status: HttpStatus.BAD_REQUEST,
      type: ProblemType.ValidationError,
      title: 'Validation Error',
    },
  };
  const mapped = errorMap[error.constructor.name];
  if (!mapped) {
    return null;
  }
  const isValidationError = mapped.type === ProblemType.ValidationError;

  return {
    type: mapped.type,
    title: mapped.title,
    status: mapped.status,
    detail: error.message,
    ...(isValidationError ? { errors: [{ message: error.message }] } : {}),
  };
}
