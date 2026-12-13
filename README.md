# Gather — Event Ticket Booking

Gather is a small full-stack app for discovering events and booking tickets. People can create an account, browse and filter upcoming events, reserve seats, and manage their bookings. Admins can create and maintain event listings.

## Features

- Register and sign in with JWT authentication.
- Search upcoming events by name, venue, category, dates, and price.
- Book available seats and cancel eligible bookings.
- Admin tools for creating, editing, and deleting events, and adding seats.
- SQLite persistence through Prisma.
- A React interface with protected pages and inline error messages.

## Tech stack

**Backend:** Node.js, TypeScript, Express, Prisma, SQLite, JWT, bcrypt, Zod, Jest, and Supertest.

**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, and Vitest.

## Project layout

```text
backend/
  prisma/          Schema, migrations, and admin seed
  src/             Routes, controllers, services, repositories, middleware
  tests/           Jest and Supertest tests
frontend/
  .npmrc           Enables npm legacy-peer-deps for this app
  src/
    components/    Shared layout and route protection
    contexts/      Authentication state
    pages/         Login, registration, events, bookings, and admin
    lib/           API client and helpers
docs/
  test-report/     Saved backend coverage report
```

## API

All endpoints are under `/api`. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT |
| `GET` | `/api/events` | Signed in | List upcoming events |
| `GET` | `/api/events/search` | Signed in | Search events with filters |
| `GET` | `/api/events/:id` | Public | Read an event |
| `POST` | `/api/events` | Admin | Create an event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase available seats |
| `POST` | `/api/events/:id/book` | Signed in | Book tickets |
| `GET` | `/api/bookings/me` | Signed in | List the current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Signed in | Cancel an owned booking |

Search accepts `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, and `maxPrice` query parameters.

## Business rules

- Event codes are unique. Reusing an event's own code on update is allowed.
- Ticket counts must be whole numbers of at least one and cannot exceed available seats. Booking a sold-out or started event is rejected.
- A booking records its ticket count, confirmed/cancelled status, booking time, and total price at the time of booking.
- Only the booking owner can cancel, only before the event starts, and only once. A successful cancellation returns the seats.
- Event creation, editing, deletion, and adding seats require an admin account.
- Event listing and search require authentication; event details are public.
- Booking and cancellation use Prisma transactions to keep seat counts and booking records consistent.

## Getting started

You’ll need Node.js and npm. Start the backend and frontend in separate terminals.

### Backend

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLite connection string; the example uses a local file |
| `JWT_SECRET` | Secret used to sign JWTs; replace the example value |
| `JWT_EXPIRES_IN` | Token lifetime, such as `1h` |
| `ADMIN_EMAIL` | Email for the seeded administrator |
| `ADMIN_PASSWORD` | Password for the seeded administrator |

Apply the Prisma migrations, seed the admin account, and start the API:

```powershell
npm run db:deploy
npm run seed
npm run dev
```

The seed command creates or updates the admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. To create a new migration after changing the schema, run `npm run db:migrate -- --name <migration-name>`.

### Frontend

The frontend has a local `.npmrc` setting `legacy-peer-deps=true`, so `npm install` uses that setting automatically.

```powershell
Set-Location frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` if the API is not at the example URL, `http://localhost:3000/api`. The backend allows the Vite origin `http://localhost:5173`.

## Tests and builds

Run backend checks from `backend/`:

```powershell
npm test
npm run test:coverage
npm run build
```

Run frontend checks from `frontend/`:

```powershell
npm test
npm run build
```

The backend tests use a separate SQLite test database and reset its data between tests.

## Test Report

The saved backend coverage snapshot is in [`docs/test-report/backend-coverage.txt`](docs/test-report/backend-coverage.txt). Run `npm run test:coverage` in `backend/` to print a fresh report; that command does not overwrite the saved text file.

## Screenshots

- [Login](docs/screenshots/login.png)
- [Events](docs/screenshots/events.png)
- [Booking modal](docs/screenshots/booking-modal.png)
- [My bookings](docs/screenshots/my-bookings.png)
- [Admin](docs/screenshots/admin.png)

These are the expected screenshot paths; the image files were not present in this checkout when the README was written.

## My AI Usage

**Tool:** Copilot SDK in VS Code. This session was not performed with Claude.

**How:** AI assistance was used for scaffolding, writing tests before implementation, debugging, and drafting this README.

**Reflection:** It made the repetitive setup and test cycles quicker, but generated code still needed hands-on review and verification. The existing coverage report is linked as-is rather than restating its results.

The full chat history is intended to be kept in `/prompts`; that directory was not present in this checkout.

## Known limitations

- Payments and ticket delivery are not integrated.
- Event listing is upcoming-only and there is no pagination.
- The admin screen manages events returned by that upcoming-event list.
- Price display uses USD; events do not currently define a currency.
- The app uses a local SQLite database and is intended as a kata, not a production deployment.
