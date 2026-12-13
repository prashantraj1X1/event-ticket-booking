import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { authenticate, requireAdmin } from "../src/middleware/auth";

const app = express();
app.get("/protected", authenticate, (req, res) => {
  res.json({ userId: req.user?.id });
});
app.get("/admin", authenticate, requireAdmin, (_req, res) => {
  res.sendStatus(204);
});

describe("authentication middleware", () => {
  it("returns 401 when no token is provided", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
  });

  it("returns 401 for a bad token", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("returns 403 when a non-admin accesses an admin route", async () => {
    const token = jwt.sign(
      { sub: "user-1", role: "USER" },
      process.env.JWT_SECRET as string,
    );
    const response = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });
});
