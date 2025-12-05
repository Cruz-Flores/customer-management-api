import { Injectable } from '@nestjs/common';

import { Id } from '../../domain/id';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerResponseDto } from '../dtos/customer-response.dto';

@Injectable()
export class GetCustomerByIdService {
  constructor(private readonly repository: CustomerRepository) {}

  async execute(id: string): Promise<CustomerResponseDto> {
    const customerId = Id.create(id);
    const customer = await this.repository.getOne(customerId);

    return CustomerMapper.toResponse(customer);
  }
}
