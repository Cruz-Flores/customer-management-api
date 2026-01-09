import { Injectable } from '@nestjs/common';

import { Address } from '../../domain/address';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { Customer } from '../../domain/customer';
import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerRepository } from '../../domain/customer.repository';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Email } from '../../domain/email';
import { EnsureEmailAvailableService } from '../../domain/ensure-email-available.service';
import { Id } from '../../domain/id';
import { Name } from '../../domain/name';
import { Phone } from '../../domain/phone';

@Injectable()
export class RegisterCustomerService {
  constructor(
    private readonly repository: CustomerRepository,
    private readonly ensureEmailAvailable: EnsureEmailAvailableService,
  ) {}

  async execute(dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    const customer = this.buildCustomerEntity(dto);
    await this.ensureEmailAvailable.execute({
      email: customer.getEmail(),
    });
    await this.repository.save(customer);

    return CustomerMapper.toResponse(customer);
  }

  private buildCustomerEntity(dto: CreateCustomerDto): Customer {
    const id = Id.create();
    const name = Name.create(dto.firstName, dto.lastName);
    const email = Email.create(dto.email);
    const phone = Phone.create(dto.phone);
    const address = Address.create({
      line1: dto.address.line1,
      line2: dto.address.line2,
      city: dto.address.city,
      state: dto.address.state,
      postalCode: dto.address.postalCode,
      country: dto.address.country,
    });

    return Customer.create({ id, name, email, phone, address });
  }
}
