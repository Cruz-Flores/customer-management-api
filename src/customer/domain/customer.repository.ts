import { Customer } from './customer';
import { Id } from './id';
import { ListCustomersQueryDto } from '../application/dtos/list-customers-query.dto';

export abstract class CustomerRepository {
  abstract save(customer: Customer): Promise<void>;
  abstract getOne(id: Id): Promise<Customer | null>;
  abstract getAll(filters?: ListCustomersQueryDto): Promise<Customer[]>;
  abstract delete(id: Id): Promise<void>;
}
