import { DomainError } from '../errors/domain-error';

export class EmailAlreadyTakenException extends DomainError {
  constructor(email: string) {
    super(`Email "${email}" is already taken`);
  }
}
