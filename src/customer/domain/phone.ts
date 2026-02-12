import { InvalidValueObjectException } from './exceptions/invalid-value-object.exception';

export class Phone {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(phone: string): Phone {
    if (!phone) {
      throw new InvalidValueObjectException('Phone number is required');
    }
    const normalized = phone.trim().replace(/[\s\-()]/g, '');
    const phoneRegex = /^\+?[0-9]{8,15}$/;
    if (!phoneRegex.test(normalized)) {
      throw new InvalidValueObjectException(`Invalid phone number: "${phone}"`);
    }

    return new Phone(normalized);
  }

  equals(other: Phone): boolean {
    return this.value === other.value;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return this.value;
  }
}
