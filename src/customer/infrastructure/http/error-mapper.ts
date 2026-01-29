import { HttpStatus } from '@nestjs/common';

import { CustomerNotFoundException } from '../../domain/exceptions/customer-not-found.exception';
import { DomainError } from '../../domain/errors/domain-error';
import { EmailAlreadyTakenException } from '../../domain/exceptions/email-already-taken.exception';
import { InvalidIdException } from '../../domain/exceptions/invalid-id.exception';

export type HttpErrorMapping = {
  status: number;
  code: string;
  message: string;
};

export function mapDomainError(error: DomainError): HttpErrorMapping | null {
  const errorMap: Record<string, Omit<HttpErrorMapping, 'message'>> = {
    [CustomerNotFoundException.name]: {
      status: HttpStatus.NOT_FOUND,
      code: 'CUSTOMER_NOT_FOUND',
    },
    [EmailAlreadyTakenException.name]: {
      status: HttpStatus.CONFLICT,
      code: 'EMAIL_ALREADY_TAKEN',
    },
    [InvalidIdException.name]: {
      status: HttpStatus.BAD_REQUEST,
      code: 'INVALID_ID',
    },
  };
  const mapped = errorMap[error.constructor.name];
  if (!mapped) {
    return null;
  }

  return {
    ...mapped,
    message: error.message,
  };
}
