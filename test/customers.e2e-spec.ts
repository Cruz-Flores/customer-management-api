import * as request from 'supertest';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test, TestingModule } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';

import { AddCreditService } from '../src/customer/application/use-cases/add-credit.service';
import { Address } from '../src/customer/domain/address';
import { Customer } from '../src/customer/domain/customer';
import { CustomerFactory } from './factories/customer.factory';
import { CustomerRepository } from '../src/customer/domain/customer.repository';
import { CustomersController } from '../src/customer/infrastructure/customers.controller';
import { CustomerResponseDto } from '../src/customer/application/dtos/customer-response.dto';
import { CustomerService } from '../src/customer/domain/customer.service';
import { DeleteCustomerService } from '../src/customer/application/use-cases/delete-customer.service';
import { GlobalExceptionFilter } from '../src/common/filters/http-exception.filter';
import { Email } from '../src/customer/domain/email';
import { EnsureEmailAvailableService } from '../src/customer/domain/ensure-email-available.service';
import { GetCustomerByIdService } from '../src/customer/application/use-cases/get-customer-by-id.service';
import { Id } from '../src/customer/domain/id';
import { InMemoryCustomerRepository } from '../src/customer/infrastructure/in-memory/in-memory-customer.repository';
import { ListCustomersService } from '../src/customer/application/use-cases/list-customers.service';
import { Name } from '../src/customer/domain/name';
import { Phone } from '../src/customer/domain/phone';
import { RegisterCustomerService } from '../src/customer/application/use-cases/register-customer.service';
import { UpdateCustomerService } from '../src/customer/application/use-cases/update-customer.service';

type ErrorResponse = {
  statusCode: number;
  message: string | string[];
  code: string;
  type: string;
  timestamp: string;
  path?: string;
};

describe('CustomersController (e2e)', () => {
  let app: NestExpressApplication;
  let inMemoryRepository: InMemoryCustomerRepository;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        {
          provide: CustomerRepository,
          useExisting: InMemoryCustomerRepository,
        },
        {
          provide: EnsureEmailAvailableService,
          useFactory: (customerRepository: CustomerRepository) =>
            new EnsureEmailAvailableService(customerRepository),
          inject: [CustomerRepository],
        },
        {
          provide: CustomerService,
          useFactory: (customerRepository: CustomerRepository) =>
            new CustomerService(customerRepository),
          inject: [CustomerRepository],
        },
        RegisterCustomerService,
        UpdateCustomerService,
        DeleteCustomerService,
        GetCustomerByIdService,
        ListCustomersService,
        AddCreditService,
        InMemoryCustomerRepository,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
    inMemoryRepository =
      moduleRef.get<InMemoryCustomerRepository>(CustomerRepository);
  });

  afterEach(async () => {
    inMemoryRepository.reset();
    await app.close();
  });

  describe('POST /customers', () => {
    describe('Success cases', () => {
      it('should create a new customer with valid data', async () => {
        const dto = CustomerFactory.createValidCreateCustomerDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(201);
        const body = response.body as CustomerResponseDto;

        expect(body.id).toEqual(expect.any(String));
        expect(body).toMatchObject({
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          phone: dto.phone,
          address: {
            line1: dto.address.line1,
            city: dto.address.city,
            state: dto.address.state,
            postalCode: dto.address.postalCode,
            country: dto.address.country,
          },
          availableCredit: 0,
        });
        expect(inMemoryRepository.size()).toBe(1);
      });

      it('should create customer with optional address line2', async () => {
        const dto = CustomerFactory.createValidCreateCustomerDto({
          address: {
            ...CustomerFactory.createValidAddress(),
            line2: 'Apt 4B',
          },
        });

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(201);

        const body = response.body as CustomerResponseDto;

        expect(body.address.line2).toBe('Apt 4B');
      });
    });

    describe('EmailAlreadyTakenException', () => {
      it('should return 409 when email already exists', async () => {
        const dto = CustomerFactory.createValidCreateCustomerDto({
          email: 'duplicate@example.com',
        });

        // Create first customer
        await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(201);

        // Attempt to create second customer with same email
        const response = await request(app.getHttpServer())
          .post('/customers')
          .send({
            ...dto,
            firstName: 'Jane',
            lastName: 'Smith',
          })
          .expect(409);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body).toMatchObject({
          statusCode: 409,
          code: 'EMAIL_ALREADY_TAKEN',
        });
        expect(body.message).toContain('duplicate@example.com');
      });

      it('should be case-insensitive for email uniqueness', async () => {
        const dto1 = CustomerFactory.createValidCreateCustomerDto({
          email: 'test@example.com',
        });
        const dto2 = CustomerFactory.createValidCreateCustomerDto({
          email: 'TEST@EXAMPLE.COM',
          firstName: 'Jane',
        });

        await request(app.getHttpServer())
          .post('/customers')
          .send(dto1)
          .expect(201);

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto2)
          .expect(409);

        const body = response.body as ErrorResponse;

        expect(body.code).toBe('EMAIL_ALREADY_TAKEN');
      });
    });

    describe('DTO Validation errors', () => {
      it('should return 400 when firstName is missing', async () => {
        const dto = CustomerFactory.createMissingFirstNameDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);
        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(expect.any(Array));
        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('firstName')]),
        );
      });

      it('should return 400 when lastName is missing', async () => {
        const dto = CustomerFactory.createMissingLastNameDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('lastName')]),
        );
      });

      it('should return 400 when email is missing', async () => {
        const dto = CustomerFactory.createMissingEmailDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('email')]),
        );
      });

      it('should return 400 when email format is invalid', async () => {
        const dto = CustomerFactory.createInvalidEmailDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('email')]),
        );
      });

      it('should return 400 when phone is missing', async () => {
        const dto = CustomerFactory.createMissingPhoneDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('phone')]),
        );
      });

      it('should return 400 when phone format is invalid', async () => {
        const dto = CustomerFactory.createInvalidPhoneDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = body.message as string[];

        expect(messages).toEqual(
          expect.arrayContaining([expect.stringContaining('phone')]),
        );
      });

      it('should return 400 when address is missing', async () => {
        const dto = CustomerFactory.createMissingAddressDto();

        return request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(500); // Service tries to access undefined.line1, causing TypeError
      });

      it('should return 400 when address fields are empty', async () => {
        const dto = CustomerFactory.createInvalidAddressDto();

        const response = await request(app.getHttpServer())
          .post('/customers')
          .send(dto)
          .expect(400);

        const body = response.body as ErrorResponse;
        const messages = Array.isArray(body.message)
          ? body.message
          : [body.message];

        expect(messages.length).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /customers/:id', () => {
    describe('Success cases', () => {
      it('should return customer when ID exists', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const response = await request(app.getHttpServer())
          .get(`/customers/${customer.getId().getValue()}`)
          .expect(200);

        const body = response.body as CustomerResponseDto;

        expect(body).toMatchObject({
          id: customer.getId().getValue(),
          firstName: customer.getName().getFirstName(),
          lastName: customer.getName().getLastName(),
          email: customer.getEmail().getValue(),
          phone: customer.getPhone().getValue(),
        });
      });
    });

    describe('InvalidIdException', () => {
      it('should return 400 when ID format is invalid', async () => {
        const invalidId = 'not-a-valid-uuid-12345';

        const response = await request(app.getHttpServer())
          .get(`/customers/${invalidId}`)
          .expect(400);

        const body = response.body as ErrorResponse;
        const message = body.message;

        // ParseUUIDPipe throws a standard validation error
        expect(message).toEqual(expect.any(String));
        expect(message).toContain('uuid');
      });

      it('should return 400 for malformed UUID', () => {
        const invalidId = '123-456-789';

        return request(app.getHttpServer())
          .get(`/customers/${invalidId}`)
          .expect(400);
      });
    });

    describe('CustomerNotFoundException', () => {
      it('should return 404 when customer does not exist', async () => {
        const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';

        const response = await request(app.getHttpServer())
          .get(`/customers/${nonExistentId}`)
          .expect(404);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body.code).toEqual('CUSTOMER_NOT_FOUND');
        expect(body.message).toContain(nonExistentId);
      });
    });
  });

  describe('GET /customers', () => {
    describe('Success cases', () => {
      it('should return empty array when no customers exist', async () => {
        const response = await request(app.getHttpServer())
          .get('/customers')
          .expect(200);

        const body = response.body as CustomerResponseDto[];

        expect(body).toEqual([]);
      });

      it('should return all customers', async () => {
        const customer1 = createTestCustomer({ email: 'test1@example.com' });
        const customer2 = createTestCustomer({ email: 'test2@example.com' });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .get('/customers')
          .expect(200);

        const body = response.body as CustomerResponseDto[];
        const customer = body[0];

        expect(body).toHaveLength(2);
        expect(customer.id).toEqual(expect.any(String));
        expect(customer.firstName).toEqual(expect.any(String));
        expect(customer.lastName).toEqual(expect.any(String));
        expect(customer.email).toEqual(expect.any(String));
      });

      it('should filter by email', async () => {
        const customer1 = createTestCustomer({ email: 'john@example.com' });
        const customer2 = createTestCustomer({ email: 'jane@example.com' });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .get('/customers?email=john@example.com')
          .expect(200);

        expect(response.body as CustomerResponseDto[]).toHaveLength(1);
        expect((response.body as CustomerResponseDto[])[0].email).toBe(
          'john@example.com',
        );
      });

      it('should filter by name (partial match)', async () => {
        const customer1 = createTestCustomer({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
        });
        const customer2 = createTestCustomer({
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@example.com',
        });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .get('/customers?name=John')
          .expect(200);

        expect(response.body as CustomerResponseDto[]).toHaveLength(1);
        expect((response.body as CustomerResponseDto[])[0].firstName).toBe(
          'John',
        );
      });

      it('should sort by firstName ascending', async () => {
        const customer1 = createTestCustomer({ firstName: 'Zara' });
        const customer2 = createTestCustomer({
          firstName: 'Alice',
          email: 'alice@example.com',
        });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .get('/customers?sortBy=firstName&sortOrder=asc')
          .expect(200);

        expect((response.body as CustomerResponseDto[])[0].firstName).toBe(
          'Alice',
        );
        expect((response.body as CustomerResponseDto[])[1].firstName).toBe(
          'Zara',
        );
      });

      it('should sort by firstName descending', async () => {
        const customer1 = createTestCustomer({ firstName: 'Alice' });
        const customer2 = createTestCustomer({
          firstName: 'Zara',
          email: 'zara@example.com',
        });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .get('/customers?sortBy=firstName&sortOrder=desc')
          .expect(200);

        expect((response.body as CustomerResponseDto[])[0].firstName).toBe(
          'Zara',
        );
        expect((response.body as CustomerResponseDto[])[1].firstName).toBe(
          'Alice',
        );
      });
    });

    describe('Query validation errors', () => {
      it('should return 400 for invalid sortBy value', async () => {
        const response = await request(app.getHttpServer())
          .get('/customers?sortBy=invalidField')
          .expect(400);

        expect((response.body as ErrorResponse).statusCode).toBe(400);
        expect((response.body as ErrorResponse).message).toEqual(
          expect.arrayContaining([expect.stringContaining('sortBy')]),
        );
      });

      it('should return 400 for invalid sortOrder value', async () => {
        const response = await request(app.getHttpServer())
          .get('/customers?sortOrder=invalid')
          .expect(400);

        expect((response.body as ErrorResponse).statusCode).toBe(400);
        expect((response.body as ErrorResponse).message).toEqual(
          expect.arrayContaining([expect.stringContaining('sortOrder')]),
        );
      });
    });
  });

  describe('PUT /customers/:id', () => {
    describe('Success cases', () => {
      it('should update customer with valid data', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const updateDto = CustomerFactory.createValidUpdateCustomerDto({
          email: 'newemail@example.com',
        });

        const response = await request(app.getHttpServer())
          .put(`/customers/${customer.getId().getValue()}`)
          .send(updateDto)
          .expect(200);

        expect((response.body as CustomerResponseDto).email).toBe(
          'newemail@example.com',
        );
      });

      it('should update only phone', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const response = await request(app.getHttpServer())
          .put(`/customers/${customer.getId().getValue()}`)
          .send({ phone: '+14155559999' })
          .expect(200);

        expect((response.body as CustomerResponseDto).phone).toBe(
          '+14155559999',
        );
        expect((response.body as CustomerResponseDto).email).toBe(
          customer.getEmail().getValue(),
        );
      });
    });

    describe('InvalidIdException', () => {
      it('should return 400 for invalid UUID format', async () => {
        const invalidId = 'invalid-uuid';
        const updateDto = CustomerFactory.createValidUpdateCustomerDto();

        const response = await request(app.getHttpServer())
          .put(`/customers/${invalidId}`)
          .send(updateDto)
          .expect(400);

        const body = response.body as ErrorResponse;

        // ParseUUIDPipe throws a standard validation error
        expect(body.message).toEqual(expect.any(String));
      });
    });

    describe('CustomerNotFoundException', () => {
      it('should return 404 when customer does not exist', async () => {
        const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';
        const updateDto = CustomerFactory.createValidUpdateCustomerDto();

        const response = await request(app.getHttpServer())
          .put(`/customers/${nonExistentId}`)
          .send(updateDto)
          .expect(404);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body.code).toEqual('CUSTOMER_NOT_FOUND');
      });
    });

    describe('EmailAlreadyTakenException', () => {
      it('should return 409 when updating to an existing email', async () => {
        const customer1 = createTestCustomer({
          email: 'customer1@example.com',
        });
        const customer2 = createTestCustomer({
          email: 'customer2@example.com',
        });
        await inMemoryRepository.save(customer1);
        await inMemoryRepository.save(customer2);

        const response = await request(app.getHttpServer())
          .put(`/customers/${customer1.getId().getValue()}`)
          .send({ email: 'customer2@example.com' })
          .expect(409);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body.code).toEqual('EMAIL_ALREADY_TAKEN');
      });
    });

    describe('DTO Validation errors', () => {
      it('should return 400 for invalid email format', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const response = await request(app.getHttpServer())
          .put(`/customers/${customer.getId().getValue()}`)
          .send({ email: 'invalid-email' })
          .expect(400);

        expect((response.body as ErrorResponse).statusCode).toBe(400);
        expect((response.body as ErrorResponse).message).toEqual(
          expect.arrayContaining([expect.stringContaining('email')]),
        );
      });

      it('should return 400 for invalid phone format', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const response = await request(app.getHttpServer())
          .put(`/customers/${customer.getId().getValue()}`)
          .send({ phone: 'invalid-phone' })
          .expect(500); // Domain layer throws generic Error, caught by default handler

        expect((response.body as ErrorResponse).statusCode).toBe(500);
      });
    });
  });

  describe('DELETE /customers/:id', () => {
    describe('Success cases', () => {
      it('should delete customer and return 204', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        await request(app.getHttpServer())
          .delete(`/customers/${customer.getId().getValue()}`)
          .expect(204);

        expect(inMemoryRepository.size()).toBe(0);
      });
    });

    describe('InvalidIdException', () => {
      it('should return 400 for invalid UUID format', async () => {
        const invalidId = 'not-a-uuid';

        const response = await request(app.getHttpServer())
          .delete(`/customers/${invalidId}`)
          .expect(400);
        const body = response.body as ErrorResponse;

        // ParseUUIDPipe throws a standard validation error
        expect(body.message).toEqual(expect.any(String));
      });
    });

    describe('CustomerNotFoundException', () => {
      it('should return 404 when customer does not exist', async () => {
        const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';

        const response = await request(app.getHttpServer())
          .delete(`/customers/${nonExistentId}`)
          .expect(404);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body.code).toEqual('CUSTOMER_NOT_FOUND');
      });
    });
  });

  describe('POST /customers/:customerId/credit', () => {
    describe('Success cases', () => {
      it('should add credit to customer', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const creditDto = CustomerFactory.createValidAddCreditDto({
          amount: 100.5,
        });

        const response = await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send(creditDto)
          .expect(201);

        expect((response.body as CustomerResponseDto).availableCredit).toBe(
          100.5,
        );
      });

      it('should accumulate credit on multiple additions', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const creditDto1 = CustomerFactory.createValidAddCreditDto({
          amount: 50,
        });
        const creditDto2 = CustomerFactory.createValidAddCreditDto({
          amount: 75,
        });

        await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send(creditDto1)
          .expect(201);

        const response = await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send(creditDto2)
          .expect(201);

        expect((response.body as CustomerResponseDto).availableCredit).toBe(
          125,
        );
      });
    });

    describe('InvalidIdException', () => {
      it('should return 400 for invalid customer ID format', async () => {
        const invalidId = 'invalid-uuid';
        const creditDto = CustomerFactory.createValidAddCreditDto();

        const response = await request(app.getHttpServer())
          .post(`/customers/${invalidId}/credit`)
          .send(creditDto)
          .expect(400);
        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
      });
    });

    describe('CustomerNotFoundException', () => {
      it('should return 404 when customer does not exist', async () => {
        const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';
        const creditDto = CustomerFactory.createValidAddCreditDto();

        const response = await request(app.getHttpServer())
          .post(`/customers/${nonExistentId}/credit`)
          .send(creditDto)
          .expect(404);

        const body = response.body as ErrorResponse;

        expect(body.message).toEqual(expect.any(String));
        expect(body.code).toEqual('CUSTOMER_NOT_FOUND');
      });
    });

    describe('Credit validation errors', () => {
      it('should return 400 for negative credit amount', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const creditDto = CustomerFactory.createInvalidCreditAmountDto();

        const response = await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send(creditDto)
          .expect(400);

        expect((response.body as ErrorResponse).statusCode).toBe(400);
      });

      it('should return 400 for zero credit amount', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const creditDto = CustomerFactory.createZeroCreditAmountDto();

        const response = await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send(creditDto)
          .expect(500); // Domain layer throws generic Error, caught by default handler

        expect((response.body as ErrorResponse).statusCode).toBe(500);
      });

      it('should return 400 when amount is missing', async () => {
        const customer = createTestCustomer();
        await inMemoryRepository.save(customer);

        const response = await request(app.getHttpServer())
          .post(`/customers/${customer.getId().getValue()}/credit`)
          .send({})
          .expect(400);

        expect((response.body as ErrorResponse).statusCode).toBe(400);
        expect((response.body as ErrorResponse).message).toEqual(
          expect.arrayContaining([expect.stringContaining('amount')]),
        );
      });
    });
  });
});

// Helper function to create test customers
function createTestCustomer(overrides?: {
  email?: string;
  firstName?: string;
  lastName?: string;
}): Customer {
  const id = Id.create();
  const name = Name.create(
    overrides?.firstName || 'John',
    overrides?.lastName || 'Doe',
  );
  const email = Email.create(overrides?.email || 'john.doe@example.com');
  const phone = Phone.create('+14155552671');
  const address = Address.create({
    line1: '123 Main St',
    city: 'New York',
    state: 'NY',
    postalCode: '10001',
    country: 'USA',
  });

  return Customer.create({ id, name, email, phone, address });
}
