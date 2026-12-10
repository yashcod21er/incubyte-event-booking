# Event Ticket Booking System — Conversation Context

## Project

Build an Event Ticket Booking System for the Incubyte Software Craftsperson Apprentice assessment.

### Technology

- JavaScript
- React and Tailwind CSS
- Node.js and Express
- MongoDB with Mongoose
- Jest and Supertest

## Working agreement

- Work one feature at a time; do not generate the whole application at once.
- Use Red–Green–Refactor: write tests first, implement the smallest change, then refactor.
- Explain the requirement and important design choices before implementation.
- Identify edge cases and validate inputs.
- Keep responsibilities separated across routes, controllers, services, middleware, and models.
- Keep dependencies minimal and do not copy code from other repositories.
- Never commit credentials or secrets. Keep local environment files out of Git.
- Run relevant tests before calling a feature complete.
- Do not commit or push unless the user explicitly asks.
- Help the user understand the code and prepare to discuss it in interviews; review their work honestly.

## Current backend structure

```text
backend/
  src/
    app.js
    server.js
    config/database.js
    controllers/authController.js
    middleware/errorHandler.js
    models/User.js
    routes/authRoutes.js
    services/authService.js
  tests/
    integration/auth.api.test.js
    integration/health.api.test.js
    unit/authController.test.js
    unit/authRoutes.test.js
    unit/authService.test.js
    unit/database.test.js
    unit/user.model.test.js
frontend/
prompts/
```

The backend currently includes a health endpoint, MongoDB startup connection, and authentication registration/login code. User passwords are stored as hashes; the public user response omits the hash. Registration checks required fields, email shape, password length, duplicate email, and concurrent duplicate-key errors. The auth router is mounted at `/api/auth`.

The auth integration tests use `mongodb-memory-server`. Their Mongoose connection passes `runtimeAdapters: { os }` to work around a Node driver/Jest runtime-adapter issue. Atlas development uses a local ignored `.env`; never put its values in this file.

## Recent verification and Git

- Backend tests last passed: 7 suites, 25 tests.
- Project changes were committed and pushed to `master` in commit `a2ad925` (`feat: add backend authentication and database setup`).
- The exact assessment acceptance criteria have not yet been added to this repository; confirm future scope against the official brief when available.
