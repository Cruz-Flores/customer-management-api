import { Customer } from '../../domain/customer';
import { Id } from '../../domain/id';
import { ListCustomersQueryDto } from '../dtos/list-customers-query.dto';

export abstract class CustomerRepository {
  abstract save(customer: Customer): Promise<void>;
  abstract getOne(id: Id): Promise<Customer>;
  abstract getAll(filters?: ListCustomersQueryDto): Promise<Customer[]>;
  abstract delete(id: Id): Promise<void>;
}
