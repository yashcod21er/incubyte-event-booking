# Event Ticket Booking System — Session 2 Context

## Session focus

Add the first event-management API to the existing Express, MongoDB, and JWT authentication backend.

## Changes in this session

- Added an `Event` Mongoose model with a unique normalized event code, name, venue, category, date/time, ticket price, available seats, timestamps, and basic field validation.
- Added event service and controller functions to create events and list upcoming events. Duplicate event codes map to HTTP 409; model validation and cast errors map to HTTP 400.
- Mounted the event router at `/api/events`. Listing upcoming events requires a valid bearer token; creating an event additionally requires the admin role.
- Added JWT authentication middleware that verifies HS256 tokens and accepts `user` or `admin` roles, plus admin authorization middleware.
- Added model, middleware, authorization, and event API tests.

## Follow-up

The current event API integration tests exercise `GET /api/events/search` with name, venue, category, price, and date filters. The current router and service expose only `GET /api/events/` and `POST /api/events/`, so search behavior still needs implementation or the tests need to be aligned with the intended scope.

## Verification

Tests have not been run as part of this session summary.
