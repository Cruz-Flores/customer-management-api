import { DomainError } from '../errors/domain-error';

export class InvalidValueObjectException extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
