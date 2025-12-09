import { randomUUID } from 'crypto';

import { InvalidIdException } from './exceptions/invalid-id.exception';

export class Id {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(id?: string): Id {
    if (!id) {
      return new Id(randomUUID());
    }
    if (!this.isValidUuid(id)) {
      throw new InvalidIdException(id);
    }
    return new Id(id);
  }

  equals(other: Id): boolean {
    return this.value === other.value;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return this.value;
  }

  private static isValidUuid(id: string): boolean {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    return uuidRegex.test(id);
  }
}
