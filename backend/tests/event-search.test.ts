import request from "supertest";
import app from "../src/app";
import { insertEvent } from "./helpers/events";

describe("GET /api/events/search", () => {
  beforeEach(async () => {
    await insertEvent({
      code: "EVT-ROCK",
      name: "Summer Rock Festival",
      venue: "North Hall",
      category: "Music",
      dateTime: "2031-07-10T18:00:00.000Z",
      price: 50,
    });
    await insertEvent({
      code: "EVT-JAZZ",
      name: "Jazz Night",
      venue: "South Hall",
      category: "Music",
      dateTime: "2031-08-15T18:00:00.000Z",
      price: 100,
    });
    await insertEvent({
      code: "EVT-TECH",
      name: "Tech Expo",
      venue: "North Hall",
      category: "Technology",
      dateTime: "2031-09-20T18:00:00.000Z",
      price: 250,
    });
  });

  it("matches name by case-insensitive substring", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "rOcK" });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-ROCK",
    ]);
  });

  it("filters by venue", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "North Hall" });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-ROCK",
      "EVT-TECH",
    ]);
  });

  it("filters by category", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "Music" });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-ROCK",
      "EVT-JAZZ",
    ]);
  });

  it("filters by dateFrom", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ dateFrom: "2031-08-01T00:00:00.000Z" });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-JAZZ",
      "EVT-TECH",
    ]);
  });

  it("filters by dateTo", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ dateTo: "2031-08-31T23:59:59.999Z" });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-ROCK",
      "EVT-JAZZ",
    ]);
  });

  it("filters by minimum price", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ minPrice: 100 });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-JAZZ",
      "EVT-TECH",
    ]);
  });

  it("filters by maximum price", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ maxPrice: 100 });

    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-ROCK",
      "EVT-JAZZ",
    ]);
  });

  it("combines all supplied filters", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        name: "night",
        venue: "South Hall",
        category: "Music",
        dateFrom: "2031-08-01T00:00:00.000Z",
        dateTo: "2031-08-31T23:59:59.999Z",
        minPrice: 75,
        maxPrice: 125,
      });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "EVT-JAZZ",
    ]);
  });

  it("returns an empty result when no event matches", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "unmatched" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("returns 400 when minPrice is greater than maxPrice", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ minPrice: 200, maxPrice: 100 });

    expect(response.status).toBe(400);
  });
});
