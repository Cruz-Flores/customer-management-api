export class CustomerResponseDto {
  id!: string;
  firstName!: string;
  lastName!: string;
  email!: string;
  phone!: string;
  line1!: string;
  line2?: string;
  city!: string;
  state!: string;
  postalCode!: string;
  country!: string;
  availableCredit!: number;
}
