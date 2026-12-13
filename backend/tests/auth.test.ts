import request from "supertest";
import app from "../src/app";

describe("authentication", () => {
  it("registers a user without returning the password", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Taylor",
      email: "taylor@example.com",
      password: "correct-horse-42",
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: "Taylor",
      email: "taylor@example.com",
      role: "USER",
    });
    expect(response.body.user).not.toHaveProperty("passwordHash");
    expect(JSON.stringify(response.body)).not.toContain("correct-horse-42");
  });

  it("rejects a duplicate email with 409", async () => {
    const details = {
      name: "Taylor",
      email: "taylor@example.com",
      password: "correct-horse-42",
    };
    await request(app).post("/api/auth/register").send(details);
    const response = await request(app)
      .post("/api/auth/register")
      .send(details);

    expect(response.status).toBe(409);
  });

  it("rejects invalid registration input with 400", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "",
      email: "not-an-email",
      password: "short",
    });

    expect(response.status).toBe(400);
  });

  it("logs in and returns a JWT", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Taylor",
      email: "taylor@example.com",
      password: "correct-horse-42",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "taylor@example.com",
      password: "correct-horse-42",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).not.toHaveProperty("passwordHash");
  });

  it("rejects an incorrect password with 401", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Taylor",
      email: "taylor@example.com",
      password: "correct-horse-42",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "taylor@example.com",
      password: "incorrect-password",
    });

    expect(response.status).toBe(401);
  });
});
