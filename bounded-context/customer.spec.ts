import { Address } from '../bounded-context/domain/address';
import { Credit } from '../bounded-context/domain/credit';
import { Customer } from '../bounded-context/domain/customer';
import { Email } from '../bounded-context/domain/email';
import { Id } from '../bounded-context/domain/id';
import { Money } from '../bounded-context/domain/money';
import { Name } from '../bounded-context/domain/name';
import { Phone } from '../bounded-context/domain/phone';

class CustomerBuilder {
  private id = '550e8400-e29b-41d4-a716-446655440000';
  private firstName = 'Juan';
  private lastName = 'Pérez';
  private email = 'juan.perez@example.com';
  private phone = '+34612345678';
  private address = Address.create({
    line1: 'Calle Principal 1',
    city: 'Madrid',
    state: 'Madrid',
    postalCode: '28001',
    country: 'España',
  });

  withId(id: string): this {
    this.id = id;
    return this;
  }

  withName(firstName: string, lastName: string): this {
    this.firstName = firstName;
    this.lastName = lastName;
    return this;
  }

  withEmail(email: string): this {
    this.email = email;
    return this;
  }

  withPhone(phone: string): this {
    this.phone = phone;
    return this;
  }

  withAddress(address: Address): this {
    this.address = address;
    return this;
  }

  build(): Customer {
    return Customer.create({
      id: Id.create(this.id),
      name: Name.create(this.firstName, this.lastName),
      email: Email.create(this.email),
      phone: Phone.create(this.phone),
      address: this.address,
    });
  }
}

describe('Customer', () => {
  it('should create a valid customer with zero initial credit', () => {
    const customer = new CustomerBuilder().build();

    expect(customer.getName().toString()).toBe('Juan Pérez');
    expect(customer.getEmail().toString()).toBe('juan.perez@example.com');
    expect(customer.getAvailableCredit().toNumber()).toBe(0);
    expect(customer.getAddress()).toBeDefined();
  });

  it('should throw error when creating customer with invalid value object', () => {
    expect(() => {
      Customer.create({
        id: Id.create('invalid-uuid'),
        name: Name.create('Juan', 'Pérez'),
        email: Email.create('juan.perez@example.com'),
        phone: Phone.create('+34612345678'),
        address: Address.create({
          line1: 'Calle 1',
          city: 'Madrid',
          state: 'Madrid',
          postalCode: '28001',
          country: 'España',
        }),
      });
    }).toThrow();
  });

  describe('updateContactInfo', () => {
    let customer: Customer;

    beforeEach(() => {
      customer = new CustomerBuilder().build();
    });

    it('should update only the provided fields', () => {
      const newPhone = Phone.create('+34687654321');
      const oldEmail = customer.getEmail();
      const oldAddress = customer.getAddress();

      customer.updateContactInfo({ phone: newPhone });

      expect(customer.getPhone()).toBe(newPhone);
      expect(customer.getEmail()).toBe(oldEmail);
      expect(customer.getAddress()).toBe(oldAddress);
    });

    it('should update multiple contact fields simultaneously', () => {
      const newPhone = Phone.create('+34600111222');
      const newEmail = Email.create('nuevo@example.com');
      const newAddress = Address.create({
        line1: 'Avenida 456',
        city: 'Barcelona',
        state: 'Cataluña',
        postalCode: '08001',
        country: 'España',
      });

      customer.updateContactInfo({
        phone: newPhone,
        email: newEmail,
        address: newAddress,
      });

      expect(customer.getPhone()).toBe(newPhone);
      expect(customer.getEmail()).toBe(newEmail);
      expect(customer.getAddress()).toBe(newAddress);
    });

    it('should not modify fields when empty payload is provided', () => {
      const original = {
        phone: customer.getPhone(),
        email: customer.getEmail(),
        address: customer.getAddress(),
      };

      customer.updateContactInfo({});

      expect(customer.getPhone()).toBe(original.phone);
      expect(customer.getEmail()).toBe(original.email);
      expect(customer.getAddress()).toBe(original.address);
    });
  });

  describe('Credit', () => {
    let customer: Customer;
    beforeEach(() => {
      customer = new CustomerBuilder().build();
    });

    it('should initialize with zero credit', () => {
      expect(customer.getAvailableCredit()).toBeInstanceOf(Credit);
      expect(customer.getAvailableCredit().toNumber()).toBe(0);
    });

    it('should add and accumulate credit correctly', () => {
      customer.addAvailableCredit(Money.create(50));
      customer.addAvailableCredit(Money.create(30));

      expect(customer.getAvailableCredit().toNumber()).toBe(80);
    });

    it('should reject zero or negative credit amounts', () => {
      expect(() => customer.addAvailableCredit(Money.create(0))).toThrow();
      expect(() => customer.addAvailableCredit(Money.create(-10))).toThrow();
    });

    it('should maintain credit as non-negative invariant', () => {
      customer.addAvailableCredit(Money.create(100));
      expect(customer.getAvailableCredit().toNumber()).toBeGreaterThanOrEqual(
        0,
      );
    });
  });

  it('should handle complete lifecycle with creation, contact updates, and credit operations', () => {
    const customer = new CustomerBuilder()
      .withId('123e4567-e89b-12d3-a456-426614174000')
      .withName('Ana', 'Martínez')
      .withEmail('ana@empresa.com')
      .withPhone('+34655443322')
      .build();

    const address = Address.create({
      line1: 'Calle Alcalá 50',
      city: 'Madrid',
      state: 'Madrid',
      postalCode: '28014',
      country: 'España',
    });

    customer.updateContactInfo({ address });
    customer.addAvailableCredit(Money.create(20));

    expect(customer.getAddress()?.toString()).toContain('Calle Alcalá 50');
    expect(customer.getAvailableCredit().toNumber()).toBe(20);
    expect(customer.getEmail().toString()).toContain('@empresa.com');
  });
});
