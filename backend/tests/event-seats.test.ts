import request from "supertest";
import app from "../src/app";
import { prisma } from "../src/db/prisma";
import {
  eventInput,
  insertEvent,
  tokenFor,
} from "./helpers/events";

function addSeats(eventId: string, token: string, body: Record<string, unknown>) {
  return request(app)
    .post(`/api/events/${eventId}/add-seats`)
    .set("Authorization", `Bearer ${token}`)
    .send(body);
}

describe("POST /api/events/:id/add-seats", () => {
  it("allows an admin to add seats", async () => {
    const event = await insertEvent(eventInput({ seatsAvailable: 4 }));
    const response = await addSeats(event.id, tokenFor("ADMIN"), { seats: 3 });

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(7);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 7 });
  });

  it("rejects a non-admin", async () => {
    const event = await insertEvent();
    const response = await addSeats(event.id, tokenFor("USER"), { seats: 1 });

    expect(response.status).toBe(403);
  });

  it.each([
    ["zero", { seats: 0 }],
    ["negative", { seats: -1 }],
    ["decimal", { seats: 1.5 }],
    ["string", { seats: "2" }],
    ["missing", {}],
  ])("rejects %s seats", async (_label, body) => {
    const event = await insertEvent(eventInput({ seatsAvailable: 4 }));
    const response = await addSeats(event.id, tokenFor("ADMIN"), body);

    expect(response.status).toBe(400);
    await expect(
      prisma.event.findUniqueOrThrow({ where: { id: event.id } }),
    ).resolves.toMatchObject({ seatsAvailable: 4 });
  });
});
