# North API

Express + TypeScript API backed by PostgreSQL through TypeORM.

## Structure

```
src/
├── app.ts          # Express app: middleware, routes, 404, error handler
├── server.ts       # Connects to the database and starts the HTTP server
├── errors.ts       # AppError (HTTP status + message)
├── middleware.ts   # Not-found and global error handling
├── database/
│   ├── data-source.ts   # TypeORM DataSource (entities + migrations)
│   ├── entities/        # Entities, starting with User
│   ├── migrations/      # SQL migrations
│   ├── migrate.ts       # Migration runner
│   └── index.ts
└── modules/
    ├── index.ts    # Mounts every feature router
    ├── health/     # GET /health
    └── users/      # POST /users/validate
```

Each module owns its routes and controller, plus a service when it has
business logic. Every module folder has an `index.ts` that re-exports its
files.

## Setup

Run from the repo root:

```bash
cp apps/api/.env.example apps/api/.env   # set DATABASE_URL
yarn workspace @north/api db:migrate     # create the database schema
yarn dev:api
```

## Commands

Run from the repo root:

```bash
yarn dev:api        # start with hot reload
yarn typecheck:api  # check types
yarn build:api      # compile to dist/
yarn workspace @north/api db:migrate   # apply migrations
yarn workspace @north/api db:revert    # undo the last migration
```

## Endpoints

| Method | Path               | Description                    |
| ------ | ------------------ | ------------------------------ |
| GET    | `/health`          | Liveness check                 |
| POST   | `/users/validate`  | Validate a user payload        |

Errors use a consistent shape:

```json
{ "error": { "code": "NOT_FOUND", "message": "Route GET /nope was not found." } }
```

## Database

- Entities live in `src/database/entities/` and are registered in
  `src/database/data-source.ts`.
- `synchronize` is intentionally disabled. Add a migration under
  `src/database/migrations/` for every schema change, then run
  `yarn db:migrate`.
- The dev and migration scripts use `ts-node` because TypeORM needs
  TypeScript's decorator metadata. esbuild-based runners such as `tsx` do
  not emit it.

To add a feature: create `src/modules/<name>/` with a `*.routes.ts` and
`*.controller.ts`, add an `index.ts`, then mount the router in
`src/modules/index.ts`.
