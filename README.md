# Customer Management API

A production-ready service built with **NestJS**, applying **DDD**, **Hexagonal Architecture**, **SOLID principles**, and a clean separation between **Domain**, **Application**, and **Infrastructure** layers.

This service manages customers of an online motorbike shop, including credit management and customer listing with sorting.

---

## 🌐 Live Demo

The API is deployed and accessible at:

**https://customer-management-api-latest.onrender.com/**

- Swagger documentation: **https://customer-management-api-latest.onrender.com/api**
- Deployment: **Render**
- Database: **Supabase (PostgreSQL)**

---

## 🚀 Overview

The domain focuses on managing customers and their available credit in a motorbike shop context.

### Core Domain Entities

- **Customer** (Aggregate Root)
- **Credit** (Value Object)

### Exposed Capabilities

The service exposes REST endpoints to:

- Register, update, and delete customers
- Add credit to a customer
- List customers with filters and sorting (including sorting by available credit)

This project is intentionally designed with **clear domain modeling**, **defined ubiquitous language**, and **explicit use cases**, keeping the complexity controlled and avoiding the common pitfalls of poorly defined CRUD APIs.

---

## 🧱 Architecture

The project follows **Hexagonal Architecture** (Ports & Adapters) with **Domain-Driven Design** principles:

```
┌─────────────────────────────────────────┐
│           Infrastructure Layer          │
│  (Controllers, TypeORM, Filters)        │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│          Application Layer              │
│  (Use Cases, DTOs, Mappers)             │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│            Domain Layer                 │
│  (Entities, Value Objects, Rules)       │
└─────────────────────────────────────────┘
```

### Layer Responsibilities

#### **Domain Layer** (`src/customer/domain/`)
- Pure business logic, framework-agnostic
- Entities: `Customer` (Aggregate Root)
- Value Objects: `Id`, `Name`, `Email`, `Phone`, `Address`, `Credit`, `Money`
- Business rules and invariants
- Domain exceptions

#### **Application Layer** (`src/customer/application/`)
- Use Cases (orchestration of domain logic):
  - `RegisterCustomerService`
  - `UpdateCustomerService`
  - `DeleteCustomerService`
  - `GetCustomerByIdService`
  - `ListCustomersService`
  - `AddCreditService`
- DTOs for input/output
- Mappers (Domain ↔ Infrastructure)
- Repository interfaces (Ports)

#### **Infrastructure Layer** (`src/customer/infraestructure/`)
- HTTP Controllers (REST API)
- TypeORM implementation (Entities, Repositories)
- Exception filters
- Dependency injection (NestJS modules)

### Key Architectural Benefits

- **Testability**: Domain logic isolated from infrastructure concerns
- **Flexibility**: Easy to swap persistence (TypeORM → Prisma) or API protocol (REST → GraphQL)
- **Maintainability**: Clear boundaries and responsibilities
- **Business-first**: Domain drives the architecture, not the framework

---

## 📖 Documentation

Detailed domain and architecture documentation:

- [`docs/domain.md`](./docs/domain.md) — Domain model, ubiquitous language, business rules, assumptions

---

## 🛠️ Tech Stack

- **Node.js + NestJS** (Framework)
- **TypeScript** (Language)
- **TypeORM** (ORM)
- **PostgreSQL** (Database via Supabase)
- **Swagger/OpenAPI** (API documentation)
- **class-validator + class-transformer** (Validation)
- **Jest** (Testing framework)
- **Docker + Docker Compose** (Local development)
- **Render** (Deployment platform)

---

## 📂 Project Structure

```
src/
├── customer/
│   ├── application/
│   │   ├── dtos/              # Input/Output DTOs
│   │   ├── mappers/           # Domain ↔ Infrastructure mapping
│   │   ├── repositories/      # Repository interfaces (Ports)
│   │   └── use-cases/         # Business use cases
│   ├── domain/
│   │   ├── customer.ts        # Customer aggregate
│   │   ├── credit.ts          # Credit value object
│   │   ├── money.ts           # Money value object
│   │   ├── email.ts           # Email value object
│   │   ├── name.ts            # Name value object
│   │   ├── phone.ts           # Phone value object
│   │   ├── address.ts         # Address value object
│   │   ├── id.ts              # Id value object
│   │   └── exceptions/        # Domain exceptions
│   └── infraestructure/
│       ├── customer.module.ts # NestJS module
│       ├── customers.controller.ts
│       ├── typeorm/
│       │   ├── entities/      # TypeORM entities
│       │   └── repositories/  # TypeORM repository implementations
│       └── filters/           # Exception filters
├── database/
│   ├── database.module.ts
│   ├── data-source.ts
│   └── migrations/
├── config/
│   ├── envs.ts                # Environment configuration
│   └── index.ts
└── main.ts                    # Application bootstrap

docs/
└── domain.md                  # Domain documentation
```

---

## 🧪 Testing

Tests are available for domain logic validation.

Run tests:

```bash
yarn test
```

Run tests with coverage:

```bash
yarn test:cov
```

---

## 🚀 Running Locally

### Prerequisites

- Node.js (v18+)
- Yarn
- Docker & Docker Compose (for local PostgreSQL)

### Setup

1. Install dependencies:

```bash
yarn install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. Start PostgreSQL with Docker:

```bash
docker-compose up -d
```

4. Run migrations:

```bash
yarn migrations:run
```

5. Start the development server:

```bash
yarn start:dev
```

6. Access the API:
   - API: http://localhost:3000
   - Swagger documentation: http://localhost:3000/api

---

## 🔑 API Endpoints

### Customers

- `GET /customers` - List all customers (with filters and sorting)
- `GET /customers/:id` - Get customer by ID
- `POST /customers` - Register a new customer
- `PUT /customers/:id` - Update customer information
- `DELETE /customers/:id` - Delete customer

### Credit Management

- `POST /customers/:id/credit` - Add credit to customer

See full API documentation at **/api** (Swagger UI)

---

## 📦 Deployment

The application is deployed on:

- **Platform**: Render (with automatic deployments from main branch)
- **Database**: Supabase (Managed PostgreSQL)

Environment variables are managed through Render's dashboard

### Production Deployment Considerations

> **Note**: For production deployment on AWS, I would use **ECS (Elastic Container Service)** with Fargate for container orchestration, connected to **RDS Aurora PostgreSQL**. ECS provides better support for monolithic architectures with predictable scaling, health checks, and simplified deployment compared to Lambda. The current hexagonal architecture maintains the same layer separation, making it straightforward to deploy on any container platform.
>
> For this technical challenge, Render was chosen for simplicity and faster setup while maintaining production-ready architecture principles.

---

## 📋 Technical Challenge Context

This project was developed as a technical challenge demonstrating:

- **Domain-Driven Design** with clear bounded contexts
- **Hexagonal Architecture** for maintainability and testability
- **SOLID principles** throughout the codebase
- **Value Objects** for type safety and business rule enforcement
- **Clean separation of concerns** (Domain → Application → Infrastructure)

### Key Implementation Highlights

1. **Rich Domain Model**: Value objects (`Money`, `Credit`, `Email`, etc.) enforce business rules at compile-time
2. **Explicit Use Cases**: Each business operation is a dedicated service with clear inputs/outputs
3. **Repository Pattern**: Infrastructure-agnostic persistence abstraction
4. **OpenAPI Documentation**: Full Swagger specs for API exploration
5. **Production-Ready**: Deployed with PostgreSQL, health checks, and proper error handling

For detailed domain analysis, architecture decisions, assumptions, and open questions, see [`docs/domain.md`](./docs/domain.md).

---

## 👤 Author

**Cruz Guadalupe Flores Vargas**  
Backend Developer — Domain-Driven Architecture, TypeScript, NestJS

[GitHub](https://github.com/Cruz-Flores) | [LinkedIn](https://www.linkedin.com/in/cruz-flores)