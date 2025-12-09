# Domain Documentation

## 🧭 Domain Overview

The system manages **customers** of an online motorbike shop and tracks their **available credit**, which can be incremented through explicit business actions.

The domain consists of a central aggregate:

- **Customer** (Aggregate Root)

With critical value objects:

- **Credit** (represents available credit amount)
- **Money** (monetary value representation)
- **Name** (composed of firstName and lastName)
- **Email** (unique identifier and contact)
- **Phone** (contact information)
- **Address** (physical location)
- **Id** (UUID identifier)

The domain focuses on the correct representation of customer data and credit operations, enforcing business invariants and clear modeling boundaries using **immutable value objects** and **explicit domain rules**.

---

## 🏗️ Domain Architecture

### Aggregate Root: Customer

The `Customer` aggregate encapsulates all business logic related to customer management and credit operations.

**Key characteristics:**
- Identified by a UUID (`Id` value object)
- Maintains transactional consistency within its boundary
- Controls access to internal state through methods
- Enforces business rules and invariants

**Aggregate boundary:**
```
Customer (Aggregate Root)
├── Id (identity)
├── Name (firstName + lastName)
├── Email (unique constraint)
├── Phone
├── Address (line1, line2, city, state, postalCode, country)
└── Credit (available credit amount)
```

---

# 📚 Ubiquitous Language

This is the common language shared by developers and business stakeholders, reflecting the domain model.

### **Customer**
A person registered in the shop who can have available credit and purchase motorbikes. The customer is the central entity in the system.

### **Available Credit**
The monetary amount currently available to a customer for purchases. It starts at zero and can only be increased (never decreased or set arbitrarily).

### **Add Credit**
A business operation that increases a customer's available credit by a specified positive amount. This is the only way to modify credit.

### **Register Customer**
The action of creating a new customer in the system with their personal and contact information.

### **Contact Information**
Email, phone, and physical address used to communicate with and identify the customer.

### **Money**
A value object representing a monetary amount with precision handling (2 decimal places).

---

# 🧱 Domain Model

## Customer (Aggregate Root)

| Property        | Type    | Description              | Rules                     |
| --------------- | ------- | ------------------------ | ------------------------- |
| id              | Id      | UUID identifier          | Immutable, unique         |
| name            | Name    | First and last name      | Immutable, required       |
| email           | Email   | Contact email            | Unique, valid format      |
| phone           | Phone   | Contact phone            | Valid format              |
| address         | Address | Physical location        | Complete address required |
| availableCredit | Credit  | Current available credit | Starts at 0, non-negative |
| createdAt       | Date    | Creation timestamp       | Auto-generated            |
| updatedAt       | Date    | Last update timestamp    | Auto-updated              |
| deletedAt       | Date?   | Soft delete timestamp    | Null if active            |

### Domain Invariants

1. **Email uniqueness**: No two customers can share the same email (only among active customers)
2. **Credit non-negativity**: Available credit cannot be negative
3. **Immutable identity**: Customer ID cannot change after creation
4. **Name immutability**: Customer name cannot be changed (business decision)
5. **Soft delete exclusion**: Deleted customers (deletedAt not null) are excluded from standard queries

---

# 🧩 Value Objects

Value objects are immutable, self-validating objects defined by their attributes rather than identity.

### **Id**
- Wraps a UUID string
- Validates UUID format
- Immutable after creation
- Used as unique identifier across the system

### **Name**
- Composed of `firstName` and `lastName`
- Both fields required and non-empty
- Immutable after customer creation
- Encapsulates name validation logic

### **Email**
- Validates email format (RFC standard)
- Must be unique across all customers (enforced at repository level)
- Immutable identity characteristic
- Provides business-level validation

### **Phone**
- Validates phone format
- Can be updated as part of contact information
- Encapsulates phone validation rules

### **Address**
- Complex value object with:
  - line1 (required)
  - line2 (optional)
  - city (required)
  - state (required)
  - postalCode (required)
  - country (required)
- Can be updated as part of contact information
- Self-validates completeness

### **Money**
- Represents monetary amounts
- Precision: 2 decimal places
- Validates non-negative values when used for credit
- Provides arithmetic operations (`add`)
- Immutable: operations return new instances

### **Credit**
- Wraps a `Money` value object
- Enforces credit-specific business rules:
  - Cannot be negative
  - Must start at zero
  - Can only be increased (through `add` operation)
- Prevents arbitrary credit assignment
- Immutable: operations return new instances

---

# 🧬 Business Rules

## Customer Rules

1. **Unique Email**: Email must be unique across all customers
   - Enforced at domain and persistence layers
   - Prevents duplicate registrations

2. **Initial Credit**: New customers start with zero available credit
   - Enforced in aggregate creation
   - No exceptions allowed

3. **Immutable Identity**: Customer ID and name cannot change
   - Identity is permanent once assigned
   - Name changes require business approval (not implemented)

4. **Contact Information Updates**: Email, phone, and address can be updated
   - Validated through value objects
   - Email uniqueness maintained on updates

5. **Soft Delete Behavior**: Deleted customers are logically removed
   - TypeORM's `@DeleteDateColumn` sets `deletedAt` timestamp
   - Deleted customers excluded from queries automatically
   - Deleted customers cannot receive credit or be updated
   - Data retained for audit and compliance purposes

## Credit Rules

1. **Non-Negativity**: Credit cannot be negative
   - Enforced in `Credit` value object
   - Prevents overdraft scenarios

2. **Increment-Only**: Credit can only be increased, never decreased or set arbitrarily
   - Only `addCredit` operation available
   - Amount must be positive (> 0)
   - No direct credit assignment or reduction

3. **Positive Additions**: When adding credit, amount must be > 0
   - Zero or negative amounts rejected
   - Enforced in domain layer

4. **Transactional Integrity**: Credit modifications must be atomic
   - Changes persisted immediately through repository
   - No partial credit updates allowed

---

# 🎯 Use Cases

The domain defines **Commands** (write operations) and **Queries** (read operations), following CQRS principles.

## 🟦 Commands (Write)

### **1. RegisterCustomer**
Creates a new customer in the system.

**Input:**
- firstName: string
- lastName: string
- email: string (unique)
- phone: string
- address: Address (line1, line2, city, state, postalCode, country)

**Business Rules:**
- Email must be unique across all customers
- All fields are required except address.line2
- Customer starts with zero available credit
- ID is auto-generated (UUID)

**Output:**
- CustomerResponseDto with all customer data

---

### **2. UpdateCustomer**
Updates customer contact information.

**Input:**
- customerId: UUID
- email: Email (optional)
- phone: Phone (optional)
- address: Address (optional)

**Business Rules:**
- Customer must exist
- If email is updated, it must remain unique
- At least one field must be provided for update
- Name cannot be changed (immutable business rule)

**Output:**
- Updated CustomerResponseDto

---

### **3. DeleteCustomer**
Logically removes a customer from the system.

**Input:**
- customerId: UUID

**Business Rules:**
- Customer must exist
- Performs soft delete (sets deletedAt timestamp)
- Deleted customers are excluded from queries by default
- Deleted customers cannot be updated or receive credit

**Output:**
- void (HTTP 204 No Content)

**Implementation Details:**
- Uses TypeORM's `@DeleteDateColumn` for automatic soft delete handling
- Deleted records remain in database with `deleted_at` timestamp
- Can be recovered or permanently deleted if needed

---

### **4. AddCredit**
Increases a customer's available credit.

**Input:**
- customerId: UUID
- amount: number (must be > 0)

**Business Rules:**
- Customer must exist
- Amount must be positive (> 0)
- Credit can only be increased, never decreased
- No arbitrary credit assignment allowed

**Output:**
- CustomerResponseDto with updated available credit

**Important Assumption:**
> We assume that when adding credit, an external system or authorized person has validated that the customer is eligible to receive credit. This validation is outside the scope of this bounded context.

---

## 🟩 Queries (Read)

### **5. GetCustomerById**
Retrieves a single customer by their unique identifier.

**Input:**
- customerId: UUID

**Output:**
- CustomerResponseDto or 404 if not found

---

### **6. ListCustomers**
Returns a list of customers with optional filtering and sorting capabilities.

**Input (Query Parameters):**
- email: string (optional) - Filter by exact email match
- name: string (optional) - Filter by name (partial match on firstName or lastName)
- sortBy: enum (optional) - Field to sort by:
  - `firstName`
  - `lastName`
  - `email`
  - `availableCredit`
- sortOrder: enum (optional) - Sort direction:
  - `asc` (ascending)
  - `desc` (descending)

**Default Behavior:**
- No sorting applied if not specified
- Returns all customers if no filters provided

**Output:**
- Array of CustomerResponseDto

**Design Decision:**
This single flexible endpoint avoids the anti-pattern of creating multiple specialized endpoints like `/customers/byCredit`, `/customers/byName`, etc.

---

# 📝 Assumptions & Design Decisions

## Core Assumptions

1. **Credit Authorization**: 
   > We assume that when adding credit, an external system or authorized person has validated that the customer is eligible to receive credit. Credit authorization and approval workflows are outside this bounded context.

2. **Single Currency**:
   - All monetary amounts are in a single currency (assumed EUR)
   - Multi-currency support is not implemented
   - Currency conversion is out of scope

3. **Credit History Not Tracked**:
   - No audit trail of credit additions
   - Only current available credit is stored
   - Historical credit operations are not persisted
   - Future enhancement: Event sourcing for credit history

4. **No Credit Consumption**:
   - System only manages credit additions
   - Credit usage (purchases) is handled by other bounded contexts
   - No credit deduction operations available

5. **Authentication/Authorization Out of Scope**:
   - No user authentication implemented
   - No role-based access control
   - Assumed to be handled by API Gateway or separate service

6. **Soft Delete Implementation**:
   - Customers are logically deleted using soft delete
   - TypeORM's `@DeleteDateColumn` manages the `deleted_at` timestamp
   - Deleted customers are automatically excluded from queries
   - Physical deletion not implemented (data retained for audit purposes)

7. **Name Immutability**:
   - Customer name cannot be changed after registration
   - Business decision: name changes require manual approval process
   - Could be relaxed in future iterations

8. **Synchronous Operations**:
   - All operations are synchronous
   - No event-driven architecture implemented
   - No message queues or async processing

## Design Decisions

### Why Hexagonal Architecture?

- **Testability**: Domain logic can be tested without infrastructure dependencies
- **Technology Independence**: Easy to swap persistence layer (TypeORM → Prisma) or framework
- **Business Focus**: Domain model drives the architecture, not the database schema
- **Maintainability**: Clear separation of concerns and well-defined boundaries

### Why Value Objects?

- **Immutability**: Prevents accidental state changes
- **Self-validation**: Business rules enforced at construction
- **Type Safety**: Compile-time guarantees (Money vs number)
- **Expressiveness**: Domain concepts explicitly modeled (`Email` vs `string`)

### Why Increment-Only Credit?

- **Business Invariant**: Prevents unauthorized credit reduction
- **Audit Trail**: In production, would integrate with event sourcing
- **Simplicity**: Clear and unambiguous operation
- **Security**: Reduces attack surface for fraud

### Why Soft Delete?

- **Data Retention**: Maintains historical records for audit and compliance
- **Recovery**: Allows restoration of accidentally deleted customers
- **Referential Integrity**: Preserves relationships with other bounded contexts
- **Business Continuity**: Deleted customers can be referenced in historical transactions

---

# ❓ Open Questions & Future Considerations

These are design considerations for future iterations or production deployment:

## Business Questions

1. **Credit History**:
   - Should the system maintain a historical record of all credit additions?
   - Should there be audit trails for compliance purposes?
   - Should credit have expiration dates?

2. **Credit Consumption**:
   - How is credit consumed when purchases are made?
   - Is this handled in a separate bounded context (Orders/Purchases)?
   - Should there be credit reservation for pending orders?

3. **Customer Lifecycle**:
   - Should deleted customers be permanently purged after a retention period?
   - Should there be a customer restoration/undelete feature?
   - Should deleted customers be completely hidden or marked as "inactive" in some contexts?

4. **Credit Limits**:
   - Should there be a maximum credit limit per customer?
   - Should credit limits be configurable per customer?
   - Who authorizes credit increases beyond certain thresholds?

5. **Name Changes**:
   - Should customer names be allowed to change?
   - What approval process is required for name changes?
   - How are name changes audited?

## Technical Questions

1. **Multi-Currency Support**:
   - Should the system support multiple currencies?
   - How should currency conversion be handled?
   - Should exchange rates be tracked?

2. **Concurrency**:
   - How should concurrent credit additions be handled?
   - Should optimistic locking be implemented?
   - What happens if two credit additions occur simultaneously?

3. **Event Sourcing**:
   - Should domain events be published for credit operations?
   - Should the system emit events for external systems to consume?
   - What events are business-critical (CustomerRegistered, CreditAdded)?

4. **Performance**:
   - Should customer listing be paginated for large datasets?
   - Should there be caching for frequently accessed customers?
   - What are the expected query patterns and volumes?

5. **Data Retention**:
   - How long should soft-deleted customer data be retained before permanent deletion?
   - Are there GDPR "right to be forgotten" requirements for permanent deletion?
   - Should there be an automated purge process for old deleted records?
   - Should customers be able to request permanent deletion vs soft delete?

6. **Validation**:
   - Should phone numbers be validated against international formats?
   - Should addresses be validated against real postal services?
   - Should email validation include DNS/MX record checks?

---

# 🧪 Testing the API

The API is deployed and can be tested at:

**Base URL**: https://customer-management-api-latest.onrender.com

**Swagger Documentation**: https://customer-management-api-latest.onrender.com/api

## Example Requests

### Create a Customer
```bash
curl -X POST https://customer-management-api-latest.onrender.com/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+34666777888",
    "address": {
      "line1": "123 Main St",
      "city": "Madrid",
      "state": "Madrid",
      "postalCode": "28001",
      "country": "Spain"
    }
  }'
```

### Add Credit
```bash
curl -X POST https://customer-management-api-latest.onrender.com/customers/{customerId}/credit \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100.50
  }'
```

### List Customers (Sorted by Credit)
```bash
curl -X GET "https://customer-management-api-latest.onrender.com/customers?sortBy=availableCredit&sortOrder=desc"
```

---

# 🚀 Deployment Architecture

## Current Infrastructure (Technical Challenge)

- **Platform**: Render (PaaS)
  - Automatic deployments from `main` branch
  - Container-based deployment
  - Health checks and auto-restart

- **Database**: Supabase (Managed PostgreSQL)
  - Automatic backups
  - Connection pooling
  - SSL connections

- **CI/CD**: GitHub Actions (implied by Render integration)
  - Automatic builds on push
  - Zero-downtime deployments

## Production Deployment Strategy (AWS)

> **Production-Ready Architecture**: For a production environment on AWS, the deployment would use:
>
> - **ECS (Elastic Container Service)** with Fargate for container orchestration
> - **Application Load Balancer (ALB)** for traffic distribution and health checks
> - **RDS Aurora PostgreSQL** for managed database with multi-AZ deployment
> - **ECR (Elastic Container Registry)** for Docker image storage
> - **CloudWatch** for logging and monitoring
> - **Secrets Manager** for environment variables and credentials
> - **VPC** with public/private subnets for network isolation
>
> **Why ECS over Lambda?**
> - Better support for monolithic architectures
> - Predictable performance and cold start elimination
> - Simplified deployment process (single container)
> - Easier debugging and log management
> - More control over container resources and scaling policies
>
> The hexagonal architecture maintains clean layer separation, making it platform-agnostic and straightforward to deploy on any container orchestration platform (ECS, Kubernetes, etc.).
>
> For this technical challenge, Render was chosen for simplicity and rapid deployment while maintaining the same architectural principles.

## Environment Configuration

Key environment variables:
- `PORT`: Application port
- `DATABASE_HOST`: PostgreSQL host (Supabase)
- `DATABASE_PORT`: Database port
- `DATABASE_NAME`: Database name
- `DATABASE_USER`: Database username
- `DATABASE_PASSWORD`: Database password

All sensitive configuration managed through Render's dashboard.

---

## 📚 Additional Documentation

For implementation details and API contracts, see:
- **Swagger UI**: https://customer-management-api-latest.onrender.com/api
- **Repository**: https://github.com/Cruz-Flores/customer-management-api

---

**Note**: This documentation reflects the current implementation for a technical challenge. Production deployments would require additional considerations around security, scalability, monitoring, and compliance.

