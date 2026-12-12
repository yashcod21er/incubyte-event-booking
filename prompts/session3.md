# Event Ticket Booking System - Session 3 Context

## Session focus

Extend the event-management API with event maintenance and ticket booking, then fix the integration-test setup and route mismatches found during verification.

## Changes in this session

- Added event search by name, venue, category, date range, and ticket-price range. Search is authenticated and returns upcoming events sorted by date.
- Added admin-only event update, deletion, and seat-capacity routes: `PUT /api/events/:id`, `DELETE /api/events/:id`, and `POST /api/events/:id/seats`.
- Added a `Booking` model with user and event references, ticket count, total price, booking date, and confirmed/cancelled status.
- Added authenticated ticket booking at `POST /api/events/:id/book`. It validates ticket quantity and event availability, reserves seats, calculates the total price, and restores seats if booking creation fails.
- Added `GET /api/bookings/me`, which returns only the authenticated user's bookings with event details populated.
- Added `POST /api/bookings/:id/cancel`. It checks booking ownership and status, rejects cancellation after the event starts, and restores the reserved seats.
- Fixed the event integration tests: declared their shared fixtures, preserved the event unique index while clearing test data, separated suites so their setup hooks do not overlap, and aligned the add-seats URL with the actual `/seats` route.

## Verification

- Full backend suite passed: 13 suites, 84 tests.
- Mongoose currently emits deprecation warnings for `findOneAndUpdate()`'s `new` option in existing event code and for `validateSync()` in model tests.

## Git

- All changes are committed and pushed to `origin/master`.
- Latest commit: `c28a759` (`feat: add ticket booking and cancellation`).
- The working tree was clean after the push.

## Current project context

- The backend uses Express, MongoDB/Mongoose, JWT authentication, Jest, and Supertest.
- The frontend folder is still empty apart from `.gitkeep`.
- The official assessment acceptance criteria have not yet been added to the repository; confirm future scope against the brief when it becomes available.
