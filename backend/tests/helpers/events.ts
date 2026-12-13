import jwt from "jsonwebtoken";
import { Booking, Event, User } from "@prisma/client";
import { prisma } from "../../src/db/prisma";

export type EventInput = {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
};

export function tokenFor(role: "USER" | "ADMIN"): string {
  return jwt.sign({ role }, process.env.JWT_SECRET as string, {
    subject: `${role.toLowerCase()}-test-user`,
  });
}

export function tokenForUser(userId: string): string {
  return jwt.sign({ role: "USER" }, process.env.JWT_SECRET as string, {
    subject: userId,
  });
}

export async function insertUser(
  email = "user@example.com",
): Promise<User> {
  return prisma.user.create({
    data: { name: "Test User", email, passwordHash: "test-hash" },
  });
}

export function eventInput(overrides: Partial<EventInput> = {}): EventInput {
  return {
    code: "EVT-001",
    name: "Summer Rock Festival",
    venue: "North Hall",
    category: "Music",
    dateTime: "2031-07-10T18:00:00.000Z",
    price: 50,
    seatsAvailable: 100,
    ...overrides,
  };
}

export async function insertEvent(
  overrides: Partial<EventInput> = {},
): Promise<Event> {
  const event = eventInput(overrides);
  return prisma.event.create({
    data: { ...event, dateTime: new Date(event.dateTime) },
  });
}

export async function insertBooking(
  userId: string,
  eventId: string,
  overrides: Partial<Pick<Booking, "tickets" | "totalPrice" | "status">> = {},
): Promise<Booking> {
  return prisma.booking.create({
    data: {
      userId,
      eventId,
      tickets: 2,
      totalPrice: 100,
      ...overrides,
    },
  });
}
