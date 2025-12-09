import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class AddCreditDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount!: number;
}
