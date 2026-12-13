import request from "supertest";
import { prisma } from "../src/db/prisma";
import app from "../src/app";
import {
  eventInput,
  insertEvent,
  insertUser,
  tokenForUser,
} from "./helpers/events";

async function postBooking(
  eventId: string,
  token: string,
  body: Record<string, unknown>,
) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${token}`)
    .send(body);
}

describe("POST /api/events/:id/book", () => {
  it("creates a confirmed booking and decreases available seats", async () => {
    const user = await insertUser();
    const event = await insertEvent(
      eventInput({ seatsAvailable: 10, price: 12.5 }),
    );

    const response = await postBooking(
      event.id,
      tokenForUser(user.id),
      { tickets: 3 },
    );

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPrice: 37.5,
      status: "CONFIRMED",
    });
    expect(response.body.booking.bookedAt).toEqual(expect.any(String));
    expect(Number.isNaN(Date.parse(response.body.booking.bookedAt))).toBe(false);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 7 });
  });

  it.each([
    ["zero", { tickets: 0 }],
    ["negative", { tickets: -1 }],
    ["decimal", { tickets: 1.5 }],
    ["string", { tickets: "2" }],
    ["missing", {}],
  ])("rejects %s tickets without changing available seats", async (_label, body) => {
    const user = await insertUser();
    const event = await insertEvent(eventInput({ seatsAvailable: 10 }));

    const response = await postBooking(
      event.id,
      tokenForUser(user.id),
      body,
    );

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 10 });
  });

  it("rejects ticket counts above available seats without changing seats", async () => {
    const user = await insertUser();
    const event = await insertEvent(eventInput({ seatsAvailable: 2 }));

    const response = await postBooking(
      event.id,
      tokenForUser(user.id),
      { tickets: 3 },
    );

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 2 });
  });

  it("rejects booking a sold-out event", async () => {
    const user = await insertUser();
    const event = await insertEvent(eventInput({ seatsAvailable: 0 }));

    const response = await postBooking(
      event.id,
      tokenForUser(user.id),
      { tickets: 1 },
    );

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 0 });
  });

  it("rejects booking a past event without changing seats", async () => {
    const user = await insertUser();
    const event = await insertEvent(
      eventInput({
        dateTime: "2020-01-01T10:00:00.000Z",
        seatsAvailable: 5,
      }),
    );

    const response = await postBooking(
      event.id,
      tokenForUser(user.id),
      { tickets: 1 },
    );

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 5 });
  });

  it("requires authentication", async () => {
    const event = await insertEvent();
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
  });

  it("returns 404 for a missing event", async () => {
    const user = await insertUser();
    const response = await postBooking(
      "missing-event",
      tokenForUser(user.id),
      { tickets: 1 },
    );

    expect(response.status).toBe(404);
  });
});
