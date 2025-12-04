import { Address } from './address';
import { Credit } from './credit';
import { Email } from './email';
import { Id } from './id';
import { Money } from './money';
import { Name } from './name';
import { Phone } from './phone';

type CreateParams = {
  id: Id;
  name: Name;
  email: Email;
  phone: Phone;
  address: Address;
};

type ContactInfo = {
  phone?: Phone;
  email?: Email;
  address?: Address;
};

export class Customer {
  private readonly id: Id;
  private readonly name: Name;
  private email: Email;
  private phone: Phone;
  private address: Address;
  private availableCredit: Credit;

  private constructor(
    id: Id,
    name: Name,
    phone: Phone,
    email: Email,
    address: Address,
  ) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.address = address;
    this.availableCredit = Credit.zero();
  }

  static create({ id, name, phone, email, address }: CreateParams): Customer {
    return new Customer(id, name, phone, email, address);
  }

  updateContactInfo(contactInfo: ContactInfo): void {
    this.phone = contactInfo.phone ?? this.phone;
    this.email = contactInfo.email ?? this.email;
    this.address = contactInfo.address ?? this.address;
  }

  addAvailableCredit(amount: Money): void {
    this.availableCredit = this.availableCredit.add(amount);
  }

  getId(): Id {
    return this.id;
  }

  getName(): Name {
    return this.name;
  }

  getPhone(): Phone {
    return this.phone;
  }

  getAddress(): Address | undefined {
    return this.address;
  }

  getEmail(): Email {
    return this.email;
  }

  getAvailableCredit(): Credit {
    return this.availableCredit;
  }
}
