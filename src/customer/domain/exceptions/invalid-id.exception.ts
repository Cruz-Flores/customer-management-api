import { DomainError } from '../errors/domain-error';

export class InvalidIdException extends DomainError {
  constructor(id: string) {
    super(`Invalid UUID format: "${id}"`);
  }
}
