import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AddressDto {
  @ApiProperty({ description: 'Address line 1', example: '123 Main St' })
  @IsNotEmpty()
  @IsString()
  line1!: string;

  @ApiProperty({
    description: 'Address line 2 (optional)',
    example: 'Apt 4B',
    required: false,
  })
  @IsOptional()
  @IsString()
  line2?: string;

  @ApiProperty({ description: 'City', example: 'New York' })
  @IsNotEmpty()
  @IsString()
  city!: string;

  @ApiProperty({ description: 'State or province', example: 'NY' })
  @IsNotEmpty()
  @IsString()
  state!: string;

  @ApiProperty({ description: 'Postal code', example: '10001' })
  @IsNotEmpty()
  @IsString()
  postalCode!: string;

  @ApiProperty({ description: 'Country', example: 'USA' })
  @IsNotEmpty()
  @IsString()
  country!: string;
}

export class CreateCustomerDto {
  @ApiProperty({ description: 'Customer first name', example: 'John' })
  @IsNotEmpty()
  @IsString()
  firstName!: string;

  @ApiProperty({ description: 'Customer last name', example: 'Doe' })
  @IsNotEmpty()
  @IsString()
  lastName!: string;

  @ApiProperty({
    description: 'Customer email address',
    example: 'john.doe@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Customer phone number',
    example: '+14155552671',
  })
  @IsNotEmpty()
  @IsPhoneNumber()
  phone!: string;

  @ApiProperty({ description: 'Customer address', type: AddressDto })
  @ValidateNested()
  @Type(() => AddressDto)
  address!: AddressDto;
}
