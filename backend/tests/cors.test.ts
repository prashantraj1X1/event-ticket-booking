import request from "supertest";
import app from "../src/app";

describe("CORS", () => {
  it("allows the Vite frontend origin", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
  });

  it("allows preflight requests with authorization headers", async () => {
    const response = await request(app)
      .options("/api/events/search")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "GET")
      .set("Access-Control-Request-Headers", "authorization,content-type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(response.headers["access-control-allow-headers"]).toContain(
      "authorization",
    );
  });

  it("does not allow unrelated origins", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "http://example.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
