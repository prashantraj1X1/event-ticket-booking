You are my pair-programmer on a TDD kata: a full-stack Event Ticket Booking System.
HARD DEADLINE: I have 2.5 hours total, so be fast and minimal.

Stack: Node.js + TypeScript + Express, SQLite via Prisma (file DB, NOT in-memory),
JWT + bcrypt + zod, Jest + Supertest. Frontend later: React + Vite + TypeScript + Tailwind.
No Docker, no extra libraries.

Rules:

TDD: for each feature give (a) failing tests, (b) minimal implementation, (c) refactor,
so I can make separate "test:", "feat:", "refactor:" commits. Give me the commit
messages. Each ends with two blank lines, then:
Co-authored-by: Claude noreply@anthropic.com
Layers: routes -> controllers -> services -> repositories. Business rules only in
services. Short comments on non-obvious logic.
Use Prisma transactions for booking and cancelling.
Tests use a separate SQLite test DB file, reset before each test.
Give complete files with paths, plus exact commands. No explanations I didn't ask for.
Business rules:

Event has: id, unique code, name, venue, category, dateTime, price, seatsAvailable.
Unique event code: 409 on create AND update (updating an event with its own code is OK).
Tickets: integer >= 1 and <= seatsAvailable, else 400 and seats unchanged.
Past events cannot be booked.
Booking stores: user, event, tickets, totalPrice (price at booking \* tickets),
bookedAt, status CONFIRMED | CANCELLED.
Cancel: only the owner, only before event start, returns tickets to seats,
cannot cancel twice.
Admin only: create/update/delete event, add-seats.
Acknowledge in one line, then wait.

7:31 pm
