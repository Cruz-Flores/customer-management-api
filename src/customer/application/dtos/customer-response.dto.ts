export class AddressResponseDto {
  line1!: string;
  line2?: string;
  city!: string;
  state!: string;
  postalCode!: string;
  country!: string;
}

export class CustomerResponseDto {
  id!: string;
  firstName!: string;
  lastName!: string;
  email!: string;
  phone!: string;
  address!: AddressResponseDto;
  availableCredit!: number;
}
