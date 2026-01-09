import { Injectable } from '@nestjs/common';

import { Address } from '../../domain/address';
import { Customer } from '../../domain/customer';
import { CustomerMapper } from '../mappers/customer.mapper';
import { CustomerRepository } from '../../domain/customer.repository';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { CustomerService } from '../../domain/customer.service';
import { Email } from '../../domain/email';
import { EnsureEmailAvailableService } from '../../domain/ensure-email-available.service';
import { Id } from '../../domain/id';
import { Phone } from '../../domain/phone';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';

type ContactInfoPatch = {
  email?: Email;
  phone?: Phone;
  address?: Address;
};

@Injectable()
export class UpdateCustomerService {
  constructor(
    private readonly repository: CustomerRepository,
    private readonly ensureEmailAvailable: EnsureEmailAvailableService,
    private readonly customerService: CustomerService,
  ) {}

  async execute(
    id: string,
    dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    const customerId = Id.create(id);
    const customer = await this.customerService.getOne(customerId);
    const contactInfoPatch = this.buildContactInfoPatch(dto, customer);
    if (!this.hasAnyChange(contactInfoPatch)) {
      return CustomerMapper.toResponse(customer);
    }
    if (
      contactInfoPatch.email &&
      !contactInfoPatch.email.equals(customer.getEmail())
    ) {
      await this.ensureEmailAvailable.execute({
        email: contactInfoPatch.email,
        userId: customerId,
      });
    }
    customer.updateContactInfo(contactInfoPatch);
    await this.repository.save(customer);

    return CustomerMapper.toResponse(customer);
  }

  private buildContactInfoPatch(
    dto: UpdateCustomerDto,
    customer: Customer,
  ): ContactInfoPatch {
    return {
      email: this.buildEmail(dto),
      phone: this.buildPhone(dto),
      address: this.buildAddress(dto, customer),
    };
  }

  private buildEmail(dto: UpdateCustomerDto): Email | undefined {
    if (!dto.email) {
      return undefined;
    }
    return Email.create(dto.email);
  }

  private buildPhone(dto: UpdateCustomerDto): Phone | undefined {
    if (!dto.phone) {
      return undefined;
    }
    return Phone.create(dto.phone);
  }

  private buildAddress(
    dto: UpdateCustomerDto,
    customer: Customer,
  ): Address | undefined {
    if (!dto.address) {
      return undefined;
    }
    const current = customer.getAddress();

    return Address.create({
      line1: dto.address.line1 ?? current.getLine1(),
      line2: dto.address.line2 ?? current.getLine2(),
      city: dto.address.city ?? current.getCity(),
      state: dto.address.state ?? current.getState(),
      postalCode: dto.address.postalCode ?? current.getPostalCode(),
      country: dto.address.country ?? current.getCountry(),
    });
  }

  private hasAnyChange(patch: ContactInfoPatch): boolean {
    return !!(patch.email || patch.phone || patch.address);
  }
}
