# Standardized Error Handling

This document describes the standardized error handling implementation across the Customer Management API.

## Overview

The application now uses a global exception filter (`GlobalExceptionFilter`) that provides a consistent error response format for all types of errors:

- **Domain errors** (business logic errors)
- **Validation errors** (class-validator)
- **HTTP exceptions** (NestJS built-in exceptions)
- **Unknown/unhandled errors**

## Error Response Format

All errors now return a standardized JSON response with the following structure:

```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": "Error message or array of messages",
  "type": "https://api.example.com/errors/bad-request",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers"
}
```

### Fields

- **statusCode**: HTTP status code (e.g., 400, 404, 409, 500)
- **code**: Machine-readable error code (e.g., `CUSTOMER_NOT_FOUND`, `EMAIL_ALREADY_TAKEN`, `BAD_REQUEST`)
- **message**: Human-readable error message (string or array of strings for validation errors)
- **type**: URL pointing to error documentation (currently a mock URL: `https://api.example.com/errors/...`)
- **timestamp**: ISO 8601 timestamp of when the error occurred
- **path**: API endpoint path where the error occurred (optional)

## Error Types

### 1. Domain Errors

Domain errors represent business logic violations. They extend the `DomainError` base class.

**Example: Customer Not Found**

```http
GET /customers/non-existent-id
```

Response:
```json
{
  "statusCode": 404,
  "code": "CUSTOMER_NOT_FOUND",
  "message": "Customer with ID 550e8400-e29b-41d4-a716-446655440000 not found",
  "type": "https://api.example.com/errors/customer-not-found",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers/550e8400-e29b-41d4-a716-446655440000"
}
```

**Example: Email Already Taken**

```http
POST /customers
{
  "email": "existing@example.com",
  ...
}
```

Response:
```json
{
  "statusCode": 409,
  "code": "EMAIL_ALREADY_TAKEN",
  "message": "Email \"existing@example.com\" is already taken",
  "type": "https://api.example.com/errors/email-already-taken",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers"
}
```

### 2. Validation Errors

Validation errors occur when request data doesn't meet the requirements defined in DTOs using class-validator decorators.

**Example: Missing Required Fields**

```http
POST /customers
{
  "firstName": "John"
  // missing lastName, email, phone, address
}
```

Response:
```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": [
    "lastName should not be empty",
    "email must be an email",
    "phone must be a valid phone number",
    "address must be a valid object"
  ],
  "type": "https://api.example.com/errors/bad-request",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers"
}
```

**Example: Invalid Email Format**

```http
POST /customers
{
  "email": "not-an-email",
  ...
}
```

Response:
```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": ["email must be an email"],
  "type": "https://api.example.com/errors/bad-request",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers"
}
```

### 3. HTTP Exceptions

Standard HTTP exceptions thrown by NestJS or custom code.

**Example: Invalid UUID Format**

```http
GET /customers/invalid-uuid
```

Response:
```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": "Validation failed (uuid is expected)",
  "type": "https://api.example.com/errors/bad-request",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers/invalid-uuid"
}
```

### 4. Unknown/Unhandled Errors

Any unexpected errors that occur during request processing.

Response:
```json
{
  "statusCode": 500,
  "code": "INTERNAL_SERVER_ERROR",
  "message": "An unexpected error occurred",
  "type": "https://api.example.com/errors/internal-server-error",
  "timestamp": "2026-02-11T22:53:00.000Z",
  "path": "/customers"
}
```

## Implementation Details

### Global Exception Filter

The `GlobalExceptionFilter` is located at `src/common/filters/http-exception.filter.ts` and is registered globally in `src/main.ts`:

```typescript
app.useGlobalFilters(new GlobalExceptionFilter());
```

### Extensibility

The system is designed to be easily extensible:

1. **Adding New Domain Errors**: Create a new exception class that extends `DomainError`, then add a mapping entry in `src/customer/infrastructure/http/error-mapper.ts`.

2. **Custom Error Codes**: Update the `getErrorCode()` method in `GlobalExceptionFilter` to handle additional HTTP status codes.

3. **Error Type URLs**: Update the `mockTypeUrl` in `GlobalExceptionFilter` when ready to replace with real documentation URLs.

### Existing Components Preserved

The implementation maintains backward compatibility:

- All existing domain exceptions remain unchanged
- The original `DomainExceptionFilter` is preserved but no longer used
- The `mapDomainError()` function continues to work as before

## Testing

All error scenarios are covered by the e2e test suite (`test/customers.e2e-spec.ts`):

- ✅ 41 passing tests
- Coverage includes all error types (domain, validation, HTTP, unknown)
- Tests verify correct status codes, error codes, and message formats
