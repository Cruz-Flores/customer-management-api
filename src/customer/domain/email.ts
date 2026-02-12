import { InvalidValueObjectException } from './exceptions/invalid-value-object.exception';

export class Email {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(email: string): Email {
    if (!email || email.trim().length === 0) {
      throw new InvalidValueObjectException('Email is required');
    }
    const normalized = email.trim().toLowerCase();
    const basicRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!basicRegex.test(normalized)) {
      throw new InvalidValueObjectException(`Invalid email format: "${email}"`);
    }

    return new Email(normalized);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return this.value;
  }
}
