import { Injectable } from '@nestjs/common';

import { Customer } from '../../domain/customer';
import { CustomerRepository } from '../../domain/customer.repository';
import { Id } from '../../domain/id';
import { ListCustomersQueryDto } from '../../application/dtos/list-customers-query.dto';

@Injectable()
export class InMemoryCustomerRepository implements CustomerRepository {
  private customers: Map<string, Customer> = new Map();
  private deletedIds: Set<string> = new Set();

  async save(customer: Customer): Promise<void> {
    await this.validateEmailUniqueness(customer);
    this.customers.set(customer.getId().getValue(), customer);

    return void 0;
  }

  private async validateEmailUniqueness(customer: Customer): Promise<void> {
    const customerId = customer.getId().getValue();
    const customerEmail = customer.getEmail().getValue();
    const customersWithEmail = await this.getAll({ email: customerEmail });
    const existingCustomerWithEmail = customersWithEmail.find(
      (c) => c.getId().getValue() !== customerId,
    );
    if (!existingCustomerWithEmail) {
      return void 0;
    }
    throw new Error(`Customer with email ${customerEmail} already exists`);
  }

  async getOne(id: Id): Promise<Customer | null> {
    if (this.deletedIds.has(id.getValue())) {
      return null;
    }
    const customer = this.customers.get(id.getValue());

    return customer ?? null;
  }

  async getAll(filters?: ListCustomersQueryDto): Promise<Customer[]> {
    let customers = Array.from(this.customers.values()).filter(
      (customer) => !this.deletedIds.has(customer.getId().getValue()),
    );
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
    this.deletedIds.add(id.getValue());

    return void 0;
  }

  reset(): void {
    this.customers.clear();
    this.deletedIds.clear();
  }

  size(): number {
    return this.customers.size - this.deletedIds.size;
  }
}
