import { Injectable, NotFoundException } from '@nestjs/common';

import { Customer } from '../../domain/customer';
import { CustomerRepository } from '../../application/repositories/customer.repository';
import { Id } from '../../domain/id';
import { ListCustomersQueryDto } from '../../application/dtos/list-customers-query.dto';

@Injectable()
export class InMemoryCustomerRepository implements CustomerRepository {
  private customers: Map<string, Customer> = new Map();

  async save(customer: Customer): Promise<void> {
    this.customers.set(customer.getId().getValue(), customer);

    return void 0;
  }

  async getOne(id: Id): Promise<Customer> {
    const customer = this.customers.get(id.getValue());
    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${id.getValue()} not found`,
      );
    }

    return customer;
  }

  async getAll(filters?: ListCustomersQueryDto): Promise<Customer[]> {
    let customers = Array.from(this.customers.values());
    if (filters?.email) {
      customers = customers.filter(
        (customer) =>
          customer.getEmail().getValue().toLowerCase() ===
          filters.email!.toLowerCase(),
      );
    }
    if (filters?.name) {
      const searchTerm = filters.name.toLowerCase();
      customers = customers.filter((customer) => {
        const fullName = customer.getName().toString().toLowerCase();
        return fullName.includes(searchTerm);
      });
    }

    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder ?? 'asc';
      const multiplier = sortOrder === 'asc' ? 1 : -1;

      customers.sort((a, b) => {
        let valueA: string | number;
        let valueB: string | number;

        switch (filters.sortBy) {
          case 'firstName':
            valueA = a.getName().getFirstName().toLowerCase();
            valueB = b.getName().getFirstName().toLowerCase();
            break;
          case 'lastName':
            valueA = a.getName().getLastName().toLowerCase();
            valueB = b.getName().getLastName().toLowerCase();
            break;
          case 'email':
            valueA = a.getEmail().getValue().toLowerCase();
            valueB = b.getEmail().getValue().toLowerCase();
            break;
          case 'availableCredit':
            valueA = a.getAvailableCredit().getValue();
            valueB = b.getAvailableCredit().getValue();
            break;
          default:
            return 0;
        }

        if (valueA < valueB) return -1 * multiplier;
        if (valueA > valueB) return 1 * multiplier;
        return 0;
      });
    }

    return customers;
  }

  async delete(id: Id): Promise<void> {
    this.customers.delete(id.getValue());

    return void 0;
  }
}
