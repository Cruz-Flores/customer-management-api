import { CustomerRepository } from './customer.repository';
import { Email } from './email';
import { EmailAlreadyTakenException } from './exceptions/email-already-taken.exception';
import { Id } from './id';

export class EnsureEmailAvailableService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute({
    email,
    userId,
  }: {
    email: Email;
    userId?: Id;
  }): Promise<void> {
    const customers = await this.customerRepository.getAll({
      email: email.getValue(),
    });
    if (customers.length === 0) {
      return void 0;
    }
    const emailIsAlreadyTaken = customers.some((customer) =>
      userId ? !customer.getId().equals(userId) : true,
    );
    if (emailIsAlreadyTaken) {
      throw new EmailAlreadyTakenException(email.getValue());
    }

    return void 0;
  }
}
