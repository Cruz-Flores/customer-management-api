import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';

import { AddCreditDto } from '../application/dtos/add-credit.dto';
import { AddCreditService } from '../application/use-cases/add-credit.service';
import { CreateCustomerDto } from '../application/dtos/create-customer.dto';
import { CustomerResponseDto } from '../application/dtos/customer-response.dto';
import { DeleteCustomerService } from '../application/use-cases/delete-customer.service';
import { GetCustomerByIdService } from '../application/use-cases/get-customer-by-id.service';
import { InvalidIdExceptionFilter } from './filters/invalid-id-exception.filter';
import { ListCustomersQueryDto } from '../application/dtos/list-customers-query.dto';
import { ListCustomersService } from '../application/use-cases/list-customers.service';
import { RegisterCustomerService } from '../application/use-cases/register-customer.service';
import { UpdateCustomerDto } from '../application/dtos/update-customer.dto';
import { UpdateCustomerService } from '../application/use-cases/update-customer.service';

@Controller('customers')
@UseFilters(InvalidIdExceptionFilter)
export class CustomersController {
  constructor(
    private readonly registerCustomerService: RegisterCustomerService,
    private readonly updateCustomerService: UpdateCustomerService,
    private readonly deleteCustomerService: DeleteCustomerService,
    private readonly getCustomerByIdService: GetCustomerByIdService,
    private readonly listCustomersService: ListCustomersService,
    private readonly addCreditService: AddCreditService,
  ) {}

  @Get(':id')
  async getOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CustomerResponseDto> {
    return this.getCustomerByIdService.execute(id);
  }

  @Get()
  async getAll(
    @Query() filters: ListCustomersQueryDto,
  ): Promise<CustomerResponseDto[]> {
    return this.listCustomersService.execute(filters);
  }

  @Post()
  async create(@Body() dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    return this.registerCustomerService.execute(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    return this.updateCustomerService.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return await this.deleteCustomerService.execute(id);
  }

  @Post(':customerId/credit')
  async addCredit(
    @Param('customerId', ParseUUIDPipe) customerId: string,
    @Body() dto: AddCreditDto,
  ): Promise<CustomerResponseDto> {
    return this.addCreditService.execute(customerId, dto.amount);
  }
}
