# North API

Express + TypeScript API backed by PostgreSQL through TypeORM.

## Structure

```
src/
├── app.ts          # Express app: middleware, routes, 404, error handler
├── server.ts       # Connects to the database and starts the HTTP server
├── errors.ts       # AppError (HTTP status + message)
├── logger.ts       # Pino logger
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
yarn workspace @north/api db:generate  # create a migration from entity changes
yarn workspace @north/api db:migrate   # apply migrations
yarn workspace @north/api db:revert    # undo the last migration
```

## Endpoints

| Method | Path               | Description                    |
| ------ | ------------------ | ------------------------------ |
| GET    | `/health`          | Liveness check                 |
| POST   | `/users`           | Create the authenticated user  |
| POST   | `/users/validate`  | Validate a user payload        |

Errors use a consistent shape:

```json
{ "error": { "code": "NOT_FOUND", "message": "Route GET /nope was not found." } }
```

## Authentication

`POST /users` requires a Clerk session token:

```bash
curl -X POST http://localhost:4000/users \
  -H "Authorization: Bearer <clerk-session-token>" \
  -H "Content-Type: application/json" \
  -d '{"firstName":"David","lastName":"Igbayilola"}'
```

The API verifies the token with `@clerk/backend` and uses the token's `sub`
claim as `clerkId`; the body cannot override it. The email address is read
from the Clerk Backend API (`primaryEmailAddress`, falling back to a verified
address) rather than the request body, so a caller cannot register under an
address they do not own. A successful create returns `201` with the saved user.

| Status | Code            | Meaning                                            |
| ------ | --------------- | -------------------------------------------------- |
| 401    | `UNAUTHORIZED`  | Missing, invalid or expired Clerk token            |
| 409    | `USER_EXISTS`   | This Clerk account already has a local profile      |
| 409    | `EMAIL_IN_USE`  | Another account already uses this email address     |
| 422    | `UNPROCESSABLE_ENTITY` | Body or Clerk profile is missing required data |
| 503    | `SERVICE_UNAVAILABLE`  | Clerk could not be reached; retry the request  |

Clients can treat `USER_EXISTS` as "already provisioned" (safe after a retry)
and should surface `EMAIL_IN_USE` to the user.

## Logging

Logging uses [Pino](https://getpino.io). Development output is pretty-printed
and coloured by `pino-pretty`; production writes JSON.

```ts
import { logger } from "./logger";

logger.info("Database connected.");
logger.warn("...");
logger.error({ err: error }, "Request failed");
```

## Database

- Entities live in `src/database/entities/` and are registered in
  `src/database/data-source.ts`.
- `synchronize` is intentionally disabled. After changing an entity:

  ```bash
  yarn workspace @north/api db:generate  # writes <timestamp>-Migration.ts
  yarn workspace @north/api db:migrate   # applies it
  ```

  Rename the generated migration file and class to describe the change
  (for example `...-add-user-avatar.ts`).
- The dev and migration scripts use `tsx`. Entity columns declare explicit
  types because `tsx` does not emit TypeORM's decorator metadata.

To add a feature: create `src/modules/<name>/` with a `*.routes.ts` and
`*.controller.ts`, add an `index.ts`, then mount the router in
`src/modules/index.ts`.
