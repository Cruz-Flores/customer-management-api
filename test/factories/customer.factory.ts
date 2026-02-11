import {
  CreateCustomerDto,
  AddressDto,
} from '../../src/customer/application/dtos/create-customer.dto';
import { UpdateCustomerDto } from '../../src/customer/application/dtos/update-customer.dto';
import { AddCreditDto } from '../../src/customer/application/dtos/add-credit.dto';
import {
  ListCustomersQueryDto,
  SortField,
  SortOrder,
} from '../../src/customer/application/dtos/list-customers-query.dto';

export class CustomerFactory {
  static createValidAddress(): AddressDto {
    return {
      line1: '123 Main St',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'USA',
    };
  }

  static createValidCreateCustomerDto(
    overrides?: Partial<CreateCustomerDto>,
  ): CreateCustomerDto {
    return {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+14155552671',
      address: this.createValidAddress(),
      ...overrides,
    };
  }

  static createValidUpdateCustomerDto(
    overrides?: Partial<UpdateCustomerDto>,
  ): UpdateCustomerDto {
    return {
      email: 'updated@example.com',
      phone: '+14155552672',
      address: this.createValidAddress(),
      ...overrides,
    };
  }

  static createValidAddCreditDto(
    overrides?: Partial<AddCreditDto>,
  ): AddCreditDto {
    return {
      amount: 100.5,
      ...overrides,
    };
  }

  static createValidListQueryDto(
    overrides?: Partial<ListCustomersQueryDto>,
  ): ListCustomersQueryDto {
    return {
      ...overrides,
    };
  }

  // Invalid DTOs for validation testing
  static createInvalidEmailDto(): CreateCustomerDto {
    return {
      ...this.createValidCreateCustomerDto(),
      email: 'invalid-email-format',
    };
  }

  static createInvalidPhoneDto(): CreateCustomerDto {
    return {
      ...this.createValidCreateCustomerDto(),
      phone: 'invalid-phone',
    };
  }

  static createMissingFirstNameDto(): Partial<CreateCustomerDto> {
    const dto = this.createValidCreateCustomerDto();
    return {
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      address: dto.address,
    };
  }

  static createMissingLastNameDto(): Partial<CreateCustomerDto> {
    const dto = this.createValidCreateCustomerDto();
    return {
      firstName: dto.firstName,
      email: dto.email,
      phone: dto.phone,
      address: dto.address,
    };
  }

  static createMissingEmailDto(): Partial<CreateCustomerDto> {
    const dto = this.createValidCreateCustomerDto();
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      address: dto.address,
    };
  }

  static createMissingPhoneDto(): Partial<CreateCustomerDto> {
    const dto = this.createValidCreateCustomerDto();
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      address: dto.address,
    };
  }

  static createMissingAddressDto(): Partial<CreateCustomerDto> {
    const dto = this.createValidCreateCustomerDto();
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
    };
  }

  static createInvalidAddressDto(): CreateCustomerDto {
    return {
      ...this.createValidCreateCustomerDto(),
      address: {
        line1: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
      },
    };
  }

  static createInvalidCreditAmountDto(): AddCreditDto {
    return {
      amount: -50,
    };
  }

  static createZeroCreditAmountDto(): AddCreditDto {
    return {
      amount: 0,
    };
  }

  static createInvalidSortByDto(): ListCustomersQueryDto {
    return {
      sortBy: 'invalidField' as SortField,
      sortOrder: 'asc',
    };
  }

  static createInvalidSortOrderDto(): ListCustomersQueryDto {
    return {
      sortBy: 'firstName',
      sortOrder: 'invalid' as SortOrder,
    };
  }
}
