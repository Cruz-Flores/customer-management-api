import { Injectable } from '@nestjs/common';

import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { ListCustomersQueryDto } from '../dtos/list-customers-query.dto';

@Injectable()
export class ListCustomersService {
  constructor(private readonly repository: CustomerRepository) {}

  async execute(
    filters?: ListCustomersQueryDto,
  ): Promise<CustomerResponseDto[]> {
    const customers = await this.repository.getAll(filters);

    return customers.map((customer) => CustomerMapper.toResponse(customer));
  }
}
