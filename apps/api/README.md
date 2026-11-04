# North API

A small Express + TypeScript API. There is intentionally **no database layer**
yet — add one only when a feature needs persistence.

## Structure

```
src/
├── app.ts          # Express app: middleware, routes, 404, error handler
├── server.ts       # Starts the HTTP server
├── errors.ts       # AppError (HTTP status + message)
├── middleware.ts   # Not-found and global error handling
└── modules/
    ├── index.ts    # Mounts every feature router
    ├── health/     # GET /health
    └── users/      # POST /users/validate
```

Each module owns its routes and controller, plus a service when it has
business logic. Every module folder has an `index.ts` that re-exports its
files.

## Commands

Run from the repo root:

```bash
yarn dev:api        # start with hot reload
yarn typecheck:api  # check types
yarn build:api      # compile to dist/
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

To add a feature: create `src/modules/<name>/` with a `*.routes.ts` and
`*.controller.ts`, add an `index.ts`, then mount the router in
`src/modules/index.ts`.
