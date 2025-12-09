import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Address } from '../../../domain/address';
import { Customer } from '../../../domain/customer';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomerRepository } from '../../../application/repositories/customer.repository';
import { Email } from '../../../domain/email';
import { Id } from '../../../domain/id';
import { ListCustomersQueryDto } from '../../../application/dtos/list-customers-query.dto';
import { Money } from '../../../domain/money';
import { Name } from '../../../domain/name';
import { Phone } from '../../../domain/phone';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly repository: Repository<CustomerEntity>,
  ) {}

  async save(customer: Customer): Promise<void> {
    const entity = this.toEntity(customer);
    await this.repository.save(entity);

    return void 0;
  }

  async getOne(id: Id): Promise<Customer> {
    const entity = await this.repository.findOne({
      where: { id: id.getValue() },
    });
    if (!entity) {
      throw new NotFoundException(
        `Customer with ID ${id.getValue()} not found`,
      );
    }

    return this.toDomain(entity);
  }

  async getAll(filters?: ListCustomersQueryDto): Promise<Customer[]> {
    const queryBuilder = this.repository.createQueryBuilder('customer');
    if (filters?.email) {
      queryBuilder.andWhere('LOWER(customer.email) = LOWER(:email)', {
        email: filters.email,
      });
    }
    if (filters?.name) {
      queryBuilder.andWhere(
        '(LOWER(customer.first_name) LIKE LOWER(:name) OR LOWER(customer.last_name) LIKE LOWER(:name))',
        { name: `%${filters.name}%` },
      );
    }
    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder ?? 'asc';
      let sortColumn: string;
      switch (filters.sortBy) {
        case 'firstName':
          sortColumn = 'customer.first_name';
          break;
        case 'lastName':
          sortColumn = 'customer.last_name';
          break;
        case 'email':
          sortColumn = 'customer.email';
          break;
        case 'availableCredit':
          sortColumn = 'customer.available_credit';
          break;
        default:
          sortColumn = 'customer.first_name';
      }
      queryBuilder.orderBy(
        sortColumn,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    }
    const entities = await queryBuilder.getMany();
    return entities.map((entity) => this.toDomain(entity));
  }

  async delete(id: Id): Promise<void> {
    await this.repository.softDelete(id.getValue());
  }

  private toEntity(customer: Customer): CustomerEntity {
    const entity = this.repository.create({
      id: customer.getId().getValue(),
      firstName: customer.getName().getFirstName(),
      lastName: customer.getName().getLastName(),
      email: customer.getEmail().getValue(),
      phone: customer.getPhone().getValue(),
      addressLine1: customer.getAddress().getLine1(),
      addressLine2: customer.getAddress().getLine2(),
      addressCity: customer.getAddress().getCity(),
      addressState: customer.getAddress().getState(),
      addressPostalCode: customer.getAddress().getPostalCode(),
      addressCountry: customer.getAddress().getCountry(),
      availableCredit: customer.getAvailableCredit().getValue(),
    });

    return entity;
  }

  private toDomain(entity: CustomerEntity): Customer {
    const id = Id.create(entity.id);
    const name = Name.create(entity.firstName, entity.lastName);
    const email = Email.create(entity.email);
    const phone = Phone.create(entity.phone);
    const address = Address.create({
      line1: entity.addressLine1,
      line2: entity.addressLine2,
      city: entity.addressCity,
      state: entity.addressState,
      postalCode: entity.addressPostalCode,
      country: entity.addressCountry,
    });
    const customer = Customer.create({ id, name, email, phone, address });
    if (entity.availableCredit > 0) {
      const credit = Money.create(entity.availableCredit);
      customer.addAvailableCredit(credit);
    }

    return customer;
  }
}
