import { InvalidValueObjectException } from './exceptions/invalid-value-object.exception';

type CreateParams = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export class Address {
  private readonly line1: string;
  private readonly line2?: string;
  private readonly city: string;
  private readonly state: string;
  private readonly postalCode: string;
  private readonly country: string;

  private constructor(
    line1: string,
    city: string,
    state: string,
    postalCode: string,
    country: string,
    line2?: string,
  ) {
    this.line1 = line1;
    this.line2 = line2;
    this.city = city;
    this.state = state;
    this.postalCode = postalCode;
    this.country = country;
  }

  static create({
    line1,
    line2,
    city,
    state,
    postalCode,
    country,
  }: CreateParams): Address {
    const isEmpty = (v?: string): boolean => !v || v.trim().length === 0;
    if (isEmpty(line1)) {
      throw new InvalidValueObjectException('Address line1 is required');
    }
    if (isEmpty(city)) {
      throw new InvalidValueObjectException('City is required');
    }
    if (isEmpty(state)) {
      throw new InvalidValueObjectException('State is required');
    }
    if (isEmpty(postalCode)) {
      throw new InvalidValueObjectException('Postal code is required');
    }
    if (isEmpty(country)) {
      throw new InvalidValueObjectException('Country is required');
    }
    const normalizedLine1 = line1.trim();
    const normalizedLine2 = line2?.trim();
    const normalizedCity = city.trim();
    const normalizedState = state.trim();
    const normalizedPostal = postalCode.trim();
    const normalizedCountry = country.trim();

    return new Address(
      normalizedLine1,
      normalizedCity,
      normalizedState,
      normalizedPostal,
      normalizedCountry,
      normalizedLine2,
    );
  }

  equals(other: Address): boolean {
    return (
      this.line1 === other.line1 &&
      this.line2 === other.line2 &&
      this.city === other.city &&
      this.state === other.state &&
      this.postalCode === other.postalCode &&
      this.country === other.country
    );
  }

  toString(): string {
    return [
      this.line1,
      this.line2,
      this.city,
      this.state,
      this.postalCode,
      this.country,
    ]
      .filter(Boolean)
      .join(', ');
  }

  getLine1(): string {
    return this.line1;
  }

  getLine2(): string | undefined {
    return this.line2;
  }

  getCity(): string {
    return this.city;
  }

  getState(): string {
    return this.state;
  }

  getPostalCode(): string {
    return this.postalCode;
  }

  getCountry(): string {
    return this.country;
  }
}
