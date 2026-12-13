import { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";

export const bookingRepository = {
  transaction<T>(
    work: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return prisma.$transaction(work);
  },

  findEvent(tx: Prisma.TransactionClient, eventId: string) {
    return tx.event.findUnique({ where: { id: eventId } });
  },

  decreaseSeats(
    tx: Prisma.TransactionClient,
    eventId: string,
    tickets: number,
    now: Date,
  ) {
    return tx.event.updateMany({
      where: {
        id: eventId,
        seatsAvailable: { gte: tickets },
        dateTime: { gt: now },
      },
      data: { seatsAvailable: { decrement: tickets } },
    });
  },

  create(
    tx: Prisma.TransactionClient,
    data: {
      userId: string;
      eventId: string;
      tickets: number;
      totalPrice: number;
    },
  ) {
    return tx.booking.create({ data });
  },

  findForUser(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" },
    });
  },

  findForCancellation(tx: Prisma.TransactionClient, bookingId: string) {
    return tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
  },

  markCancelled(
    tx: Prisma.TransactionClient,
    bookingId: string,
    userId: string,
  ) {
    return tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: BookingStatus.CONFIRMED,
      },
      data: { status: BookingStatus.CANCELLED },
    });
  },

  increaseSeats(
    tx: Prisma.TransactionClient,
    eventId: string,
    tickets: number,
  ) {
    return tx.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { increment: tickets } },
    });
  },

  findById(tx: Prisma.TransactionClient, bookingId: string) {
    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
  },
};
