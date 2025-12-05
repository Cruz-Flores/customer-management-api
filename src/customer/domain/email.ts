export class Email {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(email: string): Email {
    if (!email || email.trim().length === 0) {
      throw new Error('Email is required');
    }
    const normalized = email.trim().toLowerCase();
    const basicRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!basicRegex.test(normalized)) {
      throw new Error(`Invalid email format: "${email}"`);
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
