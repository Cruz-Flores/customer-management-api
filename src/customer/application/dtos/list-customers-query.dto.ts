import { IsOptional, IsString } from 'class-validator';

export class ListCustomersQueryDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  name?: string;
}
