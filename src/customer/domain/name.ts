export class Name {
  private readonly firstName: string;
  private readonly lastName: string;

  private constructor(firstName: string, lastName: string) {
    this.firstName = firstName;
    this.lastName = lastName;
  }

  static create(firstName: string, lastName: string): Name {
    const isValid = (field: string): boolean =>
      !field || field.trim().length === 0;
    if (isValid(firstName)) {
      throw new Error('First name is required');
    }
    if (isValid(lastName)) {
      throw new Error('Last name is required');
    }
    const normalizedFirst = firstName.trim();
    const normalizedLast = lastName.trim();

    return new Name(normalizedFirst, normalizedLast);
  }

  equals(other: Name): boolean {
    return (
      this.firstName === other.firstName && this.lastName === other.lastName
    );
  }

  toString(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  getFirstName(): string {
    return this.firstName;
  }

  getLastName(): string {
    return this.lastName;
  }
}
