import { InvalidValueObjectException } from './exceptions/invalid-value-object.exception';

export class Money {
  private readonly amount: number;

  private constructor(amount: number) {
    this.amount = amount;
  }

  static create(value: number): Money {
    if (value === null || isNaN(value)) {
      throw new InvalidValueObjectException(
        'Money amount must be a valid number',
      );
    }
    if (value < 0) {
      throw new InvalidValueObjectException('Money amount cannot be negative');
    }
    return new Money(Number(value));
  }

  add(other: Money): Money {
    return new Money(this.amount + other.amount);
  }

  subtract(other: Money): Money {
    if (other.amount > this.amount) {
      throw new InvalidValueObjectException(
        'Insufficient funds to subtract this amount',
      );
    }
    return new Money(this.amount - other.amount);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount;
  }

  toNumber(): number {
    return this.amount;
  }

  toString(): string {
    return `${this.amount}`;
  }
}
