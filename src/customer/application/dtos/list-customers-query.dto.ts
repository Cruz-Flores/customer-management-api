import { IsIn, IsOptional, IsString } from 'class-validator';

export type SortField = 'firstName' | 'lastName' | 'email' | 'availableCredit';
export type SortOrder = 'asc' | 'desc';

export class ListCustomersQueryDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['firstName', 'lastName', 'email', 'availableCredit'])
  sortBy?: SortField;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: SortOrder;
}
