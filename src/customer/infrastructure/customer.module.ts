import { Module } from '@nestjs/common';

import { AddCreditService } from '../application/use-cases/add-credit.service';
import { CustomerEntity } from './typeorm/entities/customer.entity';
import { CustomerRepository } from '../application/repositories/customer.repository';
import { CustomersController } from './customers.controller';
import { DeleteCustomerService } from '../application/use-cases/delete-customer.service';
import { GetCustomerByIdService } from '../application/use-cases/get-customer-by-id.service';
import { ListCustomersService } from '../application/use-cases/list-customers.service';
import { RegisterCustomerService } from '../application/use-cases/register-customer.service';
import { TypeOrmCustomerRepository } from './typeorm/repositories/typeorm-customer.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UpdateCustomerService } from '../application/use-cases/update-customer.service';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity])],
  controllers: [CustomersController],
  providers: [
    {
      provide: CustomerRepository,
      useClass: TypeOrmCustomerRepository,
    },
    RegisterCustomerService,
    UpdateCustomerService,
    DeleteCustomerService,
    GetCustomerByIdService,
    ListCustomersService,
    AddCreditService,
  ],
})
export class CustomerModule {}
