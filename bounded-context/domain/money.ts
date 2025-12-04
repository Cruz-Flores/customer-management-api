export class Money {
  private readonly amount: number;

  private constructor(amount: number) {
    this.amount = amount;
  }

  static create(value: number): Money {
    if (value === null || isNaN(value)) {
      throw new Error('Money amount must be a valid number');
    }
    if (value < 0) {
      throw new Error('Money amount cannot be negative');
    }
    return new Money(Number(value));
  }

  add(other: Money): Money {
    return new Money(this.amount + other.amount);
  }

  subtract(other: Money): Money {
    if (other.amount > this.amount) {
      throw new Error('Insufficient funds to subtract this amount');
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
