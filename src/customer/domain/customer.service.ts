import { Customer } from './customer';
import { CustomerRepository } from './customer.repository';
import { CustomerNotFoundException } from './exceptions/customer-not-found.exception';
import { Id } from './id';

export class CustomerService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async getOne(id: Id): Promise<Customer> {
    const customer = await this.customerRepository.getOne(id);
    if (!customer) {
      throw new CustomerNotFoundException(id);
    }

    return customer;
  }
}
