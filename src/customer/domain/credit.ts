import { InvalidValueObjectException } from './exceptions/invalid-value-object.exception';
import { Money } from './money';

export class Credit {
  private readonly value: Money;

  private constructor(value: Money) {
    this.value = value;
  }

  static create(initial: Money): Credit {
    if (initial.toNumber() < 0) {
      throw new InvalidValueObjectException(
        'Available credit cannot start negative',
      );
    }
    return new Credit(initial);
  }

  static zero(): Credit {
    return new Credit(Money.create(0));
  }

  equals(other: Credit): boolean {
    return this.value.equals(other.value);
  }

  toNumber(): number {
    return this.value.toNumber();
  }

  add(amount: Money): Credit {
    if (amount.toNumber() <= 0) {
      throw new InvalidValueObjectException(
        'Amount added to credit must be greater than 0',
      );
    }
    return new Credit(this.value.add(amount));
  }

  getAmount(): Money {
    return this.value;
  }

  getValue(): number {
    return this.value.toNumber();
  }
}
