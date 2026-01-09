import { Injectable } from '@nestjs/common';

import { CustomerRepository } from '../../domain/customer.repository';
import { CustomerService } from 'src/customer/domain/customer.service';
import { Id } from '../../domain/id';

@Injectable()
export class DeleteCustomerService {
  constructor(
    private readonly repository: CustomerRepository,
    private readonly customerService: CustomerService,
  ) {}

  async execute(id: string): Promise<void> {
    const customerId = Id.create(id);
    const customer = await this.customerService.getOne(customerId);
    await this.repository.delete(customer.getId());

    return void 0;
  }
}
