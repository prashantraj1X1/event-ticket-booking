import { Event, Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";

export type EventSearchFilters = {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minPrice?: number;
  maxPrice?: number;
};

export const eventRepository = {
  create(data: Omit<Event, "id">) {
    return prisma.event.create({ data });
  },

  findUpcoming(now: Date) {
    return prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: "asc" },
    });
  },

  findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  },

  update(id: string, data: Omit<Event, "id">) {
    return prisma.event.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.event.delete({ where: { id } });
  },

  addSeats(id: string, seats: number) {
    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  },

  search(filters: EventSearchFilters) {
    const where: Prisma.EventWhereInput = {
      ...(filters.name ? { name: { contains: filters.name } } : {}),
      ...(filters.venue ? { venue: filters.venue } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.dateFrom || filters.dateTo
        ? {
            dateTime: {
              ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
              ...(filters.dateTo ? { lte: filters.dateTo } : {}),
            },
          }
        : {}),
      ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? {
            price: {
              ...(filters.minPrice !== undefined
                ? { gte: filters.minPrice }
                : {}),
              ...(filters.maxPrice !== undefined
                ? { lte: filters.maxPrice }
                : {}),
            },
          }
        : {}),
    };

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: "asc" },
    });
  },
};
