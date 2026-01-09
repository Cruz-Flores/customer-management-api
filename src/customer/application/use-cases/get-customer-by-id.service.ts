import { Injectable } from '@nestjs/common';

import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { CustomerService } from 'src/customer/domain/customer.service';
import { Id } from '../../domain/id';

@Injectable()
export class GetCustomerByIdService {
  constructor(private readonly customerService: CustomerService) {}

  async execute(id: string): Promise<CustomerResponseDto> {
    const customerId = Id.create(id);
    const customer = await this.customerService.getOne(customerId);

    return CustomerMapper.toResponse(customer);
  }
}
