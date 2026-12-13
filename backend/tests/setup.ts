import path from "path";

process.env.DATABASE_URL = `file:${path
  .resolve(__dirname, "../prisma/test.db")
  .replace(/\\/g, "/")}`;
process.env.JWT_SECRET = "test-secret-with-sufficient-length";

const { prisma } = require("../src/db/prisma") as typeof import("../src/db/prisma");
const { resetDatabase } = require("./helpers/reset-database") as typeof import("./helpers/reset-database");

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});
