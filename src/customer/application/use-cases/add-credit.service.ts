import { Injectable } from '@nestjs/common';

import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Id } from '../../domain/id';
import { Money } from '../../domain/money';

@Injectable()
export class AddCreditService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    customerId: string,
    amount: number,
  ): Promise<CustomerResponseDto> {
    const id = Id.create(customerId);
    const customer = await this.customerRepository.getOne(id);
    const credit = Money.create(amount);
    customer.addAvailableCredit(credit);
    await this.customerRepository.save(customer);

    return CustomerMapper.toResponse(customer);
  }
}
