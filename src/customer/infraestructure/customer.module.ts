import { Module } from '@nestjs/common';

import { AddCreditService } from '../application/use-cases/add-credit.service';
import { CustomerRepository } from '../application/repositories/customer.repository';
import { CustomersController } from './customers.controller';
import { DeleteCustomerService } from '../application/use-cases/delete-customer.service';
import { GetCustomerByIdService } from '../application/use-cases/get-customer-by-id.service';
import { InMemoryCustomerRepository } from './in-memory/in-memory-customer.repository';
import { ListCustomersService } from '../application/use-cases/list-customers.service';
import { RegisterCustomerService } from '../application/use-cases/register-customer.service';
import { UpdateCustomerService } from '../application/use-cases/update-customer.service';

@Module({
  controllers: [CustomersController],
  providers: [
    {
      provide: CustomerRepository,
      useClass: InMemoryCustomerRepository,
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
