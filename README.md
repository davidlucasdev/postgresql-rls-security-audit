# PostgreSQL Multi-Tenant RLS Security Audit Demo

A practical security project focused on PostgreSQL Row-Level Security (RLS), multi-tenant data isolation, JWT authentication, and tenant authorization.

## Project Overview

This project demonstrates how to design and test a PostgreSQL multi-tenant authorization model.

## Architecture

```text
rls_backend_login
|
v
rls_backend
|
v
rls_app
|
v
PostgreSQL + RLS
```


## Security Features

- PostgreSQL Row-Level Security.
- Multi-tenant data isolation.
- Separate backend and application roles.
- Restricted database privileges.
- JWT signature verification using HS256.
- JWT issuer and audience validation.
- Token expiration validation.
- User-to-tenant authorization checks.
- Transaction-local identity configuration.
- INSERT, UPDATE, and DELETE policy enforcement.
- Composite foreign key for tenant consistency.

## Technologies

- PostgreSQL
- Node.js
- TypeScript
- JWT
- jose
- pg
- node:test

## Automated Test Results

The project currently includes 17 automated tests.

| Test Category | Passed |
|---|---:|
| JWT validation | 6 |
| RLS isolation and write policies | 8 |
| Tenant authorization | 3 |
| Total | 17 |

Last verified execution: 17 tests passed, 0 failed.

Tests were executed using the restricted PostgreSQL login `rls_backend_login`.

## Running the Tests

Install dependencies: `npm install`

Run tests: `RLS_DB_USER=rls_backend_login npm test`

## Security Scope and Limitations

- This is a local security demonstration, not a production-ready application.
- The local `auth.uid()` function simulates identity using a PostgreSQL session setting.
- This demonstration does not establish a Supabase JWT bypass.
- The local PostgreSQL environment uses `trust` authentication. Password authentication has not been verified.
- Production deployment requires additional hardening, credential management, monitoring, and security review.

## Project Purpose

This repository demonstrates practical skills in PostgreSQL security auditing, RLS policy testing, multi-tenant authorization, JWT validation, and database privilege separation.
