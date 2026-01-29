import { DomainError } from '../errors/domain-error';
import { Id } from '../id';

export class CustomerNotFoundException extends DomainError {
  constructor(id: Id) {
    super(`Customer with ID ${id.getValue()} not found`);
  }
}
