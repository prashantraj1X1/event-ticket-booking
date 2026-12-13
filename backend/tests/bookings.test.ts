import request from "supertest";
import app from "../src/app";
import { prisma } from "../src/db/prisma";
import {
  eventInput,
  insertBooking,
  insertEvent,
  insertUser,
  tokenForUser,
} from "./helpers/events";

describe("GET /api/bookings/me", () => {
  it("returns only bookings belonging to the authenticated user", async () => {
    const owner = await insertUser("owner@example.com");
    const other = await insertUser("other@example.com");
    const ownerEvent = await insertEvent(eventInput({ code: "OWNER-EVENT" }));
    const otherEvent = await insertEvent(
      eventInput({ code: "OTHER-EVENT" }),
    );
    const ownerBooking = await insertBooking(owner.id, ownerEvent.id);
    await insertBooking(other.id, otherEvent.id);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${tokenForUser(owner.id)}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((booking: { id: string }) => booking.id))
      .toEqual([ownerBooking.id]);
  });

  it("requires authentication", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.status).toBe(401);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  async function createReservedBooking(
    dateTime = "2031-07-10T18:00:00.000Z",
    status: "CONFIRMED" | "CANCELLED" = "CONFIRMED",
  ) {
    const owner = await insertUser("owner@example.com");
    const event = await insertEvent(
      eventInput({ code: "RESERVED-EVENT", dateTime, seatsAvailable: status === "CANCELLED" ? 10 : 8 }),
    );
    const booking = await insertBooking(owner.id, event.id, { status });
    return { owner, event, booking };
  }

  it("cancels the owner's booking and returns its seats", async () => {
    const { owner, event, booking } = await createReservedBooking();

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${tokenForUser(owner.id)}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("CANCELLED");
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 10 });
  });

  it("forbids another user from cancelling the booking", async () => {
    const { event, booking } = await createReservedBooking();
    const other = await insertUser("other@example.com");

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${tokenForUser(other.id)}`);

    expect(response.status).toBe(403);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 8 });
    await expect(
      prisma.booking.findUniqueOrThrow({ where: { id: booking.id } }),
    ).resolves.toMatchObject({ status: "CONFIRMED" });
  });

  it("rejects cancelling an already cancelled booking", async () => {
    const { owner, event, booking } = await createReservedBooking(
      "2031-07-10T18:00:00.000Z",
      "CANCELLED",
    );

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${tokenForUser(owner.id)}`);

    expect(response.status).toBe(409);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 10 });
  });

  it("rejects cancelling after the event starts", async () => {
    const { owner, event, booking } = await createReservedBooking(
      "2020-01-01T10:00:00.000Z",
    );

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${tokenForUser(owner.id)}`);

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 8 });
    await expect(
      prisma.booking.findUniqueOrThrow({ where: { id: booking.id } }),
    ).resolves.toMatchObject({ status: "CONFIRMED" });
  });

  it("returns 404 for a missing booking", async () => {
    const owner = await insertUser();
    const response = await request(app)
      .post("/api/bookings/missing-booking/cancel")
      .set("Authorization", `Bearer ${tokenForUser(owner.id)}`);

    expect(response.status).toBe(404);
  });

  it("requires authentication", async () => {
    const { booking } = await createReservedBooking();
    const response = await request(app).post(
      `/api/bookings/${booking.id}/cancel`,
    );

    expect(response.status).toBe(401);
  });
});
