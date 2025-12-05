import { Customer } from '../../domain/customer';
import { CustomerResponseDto } from '../dtos/customer-response.dto';

export class CustomerMapper {
  static toResponse(customer: Customer): CustomerResponseDto {
    const address = customer.getAddress();

    return {
      id: customer.getId().getValue(),
      firstName: customer.getName().getFirstName(),
      lastName: customer.getName().getLastName(),
      email: customer.getEmail().getValue(),
      phone: customer.getPhone().getValue(),
      address: {
        line1: address.getLine1(),
        line2: address.getLine2(),
        city: address.getCity(),
        state: address.getState(),
        postalCode: address.getPostalCode(),
        country: address.getCountry(),
      },
      availableCredit: customer.getAvailableCredit().getValue(),
    };
  }
}
