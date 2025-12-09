import { ApiProperty } from '@nestjs/swagger';

export class AddressResponseDto {
  @ApiProperty({ description: 'Address line 1', example: '123 Main St' })
  line1!: string;

  @ApiProperty({
    description: 'Address line 2',
    example: 'Apt 4B',
    required: false,
  })
  line2?: string;

  @ApiProperty({ description: 'City', example: 'New York' })
  city!: string;

  @ApiProperty({ description: 'State or province', example: 'NY' })
  state!: string;

  @ApiProperty({ description: 'Postal code', example: '10001' })
  postalCode!: string;

  @ApiProperty({ description: 'Country', example: 'USA' })
  country!: string;
}

export class CustomerResponseDto {
  @ApiProperty({
    description: 'Customer unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({ description: 'Customer first name', example: 'John' })
  firstName!: string;

  @ApiProperty({ description: 'Customer last name', example: 'Doe' })
  lastName!: string;

  @ApiProperty({
    description: 'Customer email address',
    example: 'john.doe@example.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Customer phone number',
    example: '+14155552671',
  })
  phone!: string;

  @ApiProperty({ description: 'Customer address', type: AddressResponseDto })
  address!: AddressResponseDto;

  @ApiProperty({ description: 'Available credit balance', example: 100.5 })
  availableCredit!: number;
}
