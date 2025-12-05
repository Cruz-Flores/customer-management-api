import { Injectable } from '@nestjs/common';

import { Id } from '../../domain/id';
import { CustomerRepository } from '../repositories/customer.repository';

@Injectable()
export class DeleteCustomerService {
  constructor(private readonly repository: CustomerRepository) {}

  async execute(id: string): Promise<void> {
    const customerId = Id.create(id);
    const customer = await this.repository.getOne(customerId);
    await this.repository.delete(customer.getId());

    return void 0;
  }
}
