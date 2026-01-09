import { Id } from '../id';

export class CustomerNotFoundException extends Error {
  constructor(id: Id) {
    super(`Customer with ID ${id.getValue()} not found`);
    this.name = 'CustomerNotFoundException';
  }
}
