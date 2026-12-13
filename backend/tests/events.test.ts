import request from "supertest";
import app from "../src/app";
import { eventInput, insertEvent, tokenFor } from "./helpers/events";

const adminToken = tokenFor("ADMIN");

function createEvent(data = eventInput()) {
  return request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send(data);
}

describe("events", () => {
  it("creates an event as an admin", async () => {
    const response = await createEvent();

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      code: "EVT-001",
      name: "Summer Rock Festival",
      seatsAvailable: 100,
    });
  });

  it("rejects a duplicate code when creating an event", async () => {
    await insertEvent();
    const response = await createEvent(eventInput({ code: "EVT-001" }));

    expect(response.status).toBe(409);
  });

  it("rejects an event update that uses another event's code", async () => {
    const event = await insertEvent();
    await insertEvent({ code: "EVT-002", name: "Jazz Night" });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventInput({ code: "EVT-002" }));

    expect(response.status).toBe(409);
  });

  it("allows an event to keep its own code during update", async () => {
    const event = await insertEvent();
    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventInput({ code: event.code, name: "Updated Festival" }));

    expect(response.status).toBe(200);
    expect(response.body.event).toMatchObject({
      code: event.code,
      name: "Updated Festival",
    });
  });

  it("rejects event management requests from non-admins", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${tokenFor("USER")}`)
      .send(eventInput());

    expect(response.status).toBe(403);
  });

  it("rejects invalid event fields with 400", async () => {
    const response = await createEvent(eventInput({ price: -1 }));

    expect(response.status).toBe(400);
  });

  it("returns 404 when updating a missing event", async () => {
    const response = await request(app)
      .put("/api/events/missing-event")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventInput());

    expect(response.status).toBe(404);
  });

  it("returns 404 when deleting a missing event", async () => {
    const response = await request(app)
      .delete("/api/events/missing-event")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });

  it("lists only upcoming events in date order", async () => {
    await insertEvent({
      code: "EVT-PAST",
      name: "Past Event",
      dateTime: "2020-01-01T10:00:00.000Z",
    });
    await insertEvent({
      code: "EVT-LATER",
      name: "Later Event",
      dateTime: "2031-08-01T10:00:00.000Z",
    });
    await insertEvent({
      code: "EVT-SOONER",
      name: "Sooner Event",
      dateTime: "2031-07-01T10:00:00.000Z",
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${tokenFor("USER")}`);

    expect(response.status).toBe(200);
    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-SOONER",
      "EVT-LATER",
    ]);
  });

  it("gets an event by id and returns 404 when it does not exist", async () => {
    const event = await insertEvent();
    const found = await request(app).get(`/api/events/${event.id}`);
    const missing = await request(app).get("/api/events/missing-event");

    expect(found.status).toBe(200);
    expect(found.body.event.id).toBe(event.id);
    expect(missing.status).toBe(404);
  });

  it("requires authentication to list events", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(401);
  });
});
