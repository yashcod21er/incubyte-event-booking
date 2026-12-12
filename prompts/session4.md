# Event Ticket Booking System - Session 4 Context

Date: 12 December 2026

## Session focus

Build the React frontend on top of the finished backend, without changing the backend, then redesign it and add a public home page.

## AI tools used

| Tool | What it was used for |
|---|---|
| Claude Code (VS Code extension, model Claude Opus 5.5) | Read the backend routes, proposed the frontend structure, wrote the React code and its tests, and ran lint, tests and builds |
| Web search and page reading in Claude Code | Studied existing ticketing sites (Barbican, Roundhouse, Luma, Eventbrite) and Baymard's ticketing research before designing |
| `playwright-cli` | Drove a real browser to try each user journey, take screenshots, check page widths and run axe accessibility scans |
| `design-taste-frontend` skill (taste-skill) | Reference for layout, cards and photo use during the redesign |
| `awesome-design-md` skill | Reference notes on well-known design systems, such as Airbnb and The Verge |
| `web-design-guidelines` skill (Vercel) | Reference rules for accessible, usable interfaces |
| `image-to-code` skill | Installed and read, but not used to produce any code |

## Prompts

The prompts are quoted as they were typed. Only the line breaks in the project brief were tidied.

### 1. Project brief

> Act as a Senior Frontend Engineer and UI/UX designer.
>
> I am building an Event Ticket Booking System for the Incubyte Software Craftsperson Apprentice assessment.
>
> TECH STACK: React.js, JavaScript, Tailwind CSS, Axios
>
> BACKEND: My backend is already implemented using Node.js, Express and MongoDB.
>
> YOUR TASK:
>
> 1. First inspect my existing backend and understand its actual API endpoints.
> 2. Design a modern, professional, responsive React application.
> 3. Build Login and Registration pages.
> 4. Build an Upcoming Events dashboard.
> 5. Implement event search and filtering.
> 6. Build event details and ticket booking.
> 7. Build My Bookings page with cancellation.
> 8. Build an Admin Dashboard.
> 9. Connect every feature to my actual APIs.
> 10. Handle loading states, errors and validation.
>
> IMPORTANT RULES:
>
> - Do not modify my backend.
> - Do not invent API endpoints.
> - Do not use mock data in the final integration.
> - Keep components reusable.
> - Follow clean code principles.
> - Keep the UI responsive.
> - Do not add unnecessary features.
> - Work feature by feature.
> - Explain your implementation.
> - Run the frontend build and tests.
> - Do not commit or push without approval.
>
> FIRST STEP: Inspect my existing project and backend API endpoints. Propose the frontend folder structure and page architecture before writing code.
>
> dont just build ai built website search from other website and laran from it and then built it

**Result:** the AI listed the real endpoints, studied other ticketing sites and proposed the folder structure. No code was written until the proposal was approved.

### 2. Approval and design tools

> okay start but first instal 5 plgins- test skill, vercel web design, awesome design.md, github image to code, playwright cli

**Result:** installed the five tools listed above, then built login and registration, events with search and filters, event details and booking, My Bookings with cancellation, and the admin page.

### 3. Blank page

> there is nothing in website

**Result:** the dev server had cached a source file while it was still being written. Refreshing that file fixed the page; the code itself was correct.

### 4. Sample data

> can u put data in my on my website

**Result:** added 14 made-up events to the development database. The frontend contains no mock data; it reads these through the API.

### 5. Redesign

> i didnt like the ui it looks very basic

**Result:** replaced the plain first version with a dark, photo-led design: a banner for the next event, photo cards, category tiles, ticket-style bookings, and an admin table with thumbnails and totals.

### 6. Public home page

> until i login i cant see my home page why? keep a option of login

**Result:** added a home page that opens without an account, with Log in and Create an account buttons and category links. The API returns events only to logged-in users, so the home page does not list events.

### 7. Admin access

> who is admin?

> make a dmin pannel

> so there is only one admin?

**Result:** the admin page already existed but no account had the `admin` role. After confirmation, the developer's own account was given that role in the development database. Registration still always creates a normal user.

### 8. This file

> add a prompt session in promt folder as what ai tool used and for what add in it

## Decisions caused by the API

- There is no endpoint for a single event, so the details page finds the event in `GET /api/events`.
- Registration returns no token, so the app logs in straight after it.
- `PUT /api/events/:id` does not change seats, so the admin page has a separate Add seats action using `POST /api/events/:id/seats`.
- The API returns upcoming events only, so the admin page cannot show past ones.
- Events have no images, so the app picks a stock photo by category or event name. Sources are in `frontend/public/photos/CREDITS.md`.

## Verification

- Frontend tests passed: 8 files, 56 tests. Lint and the production build were clean.
- The customer journey (register, filter, book, cancel) and the admin journey (create, edit, add seats, delete) were run in a real browser against the real backend with a temporary database.
- The axe scans of the main pages and dialogs reported no violations. The home, events, bookings and admin pages did not scroll sideways at phone, tablet or small desktop widths.
- Backend tests passed during this session: 84 tests. No backend file was changed.

## Known limits

- Deleting an event that has bookings leaves those bookings confirmed but without event details, and they cannot be cancelled. This is backend behaviour.
- Prices are shown in rupees because the API does not store a currency.
- "Box Office" is a placeholder product name.

## Git

- The frontend and this file were not yet committed when this was written.
