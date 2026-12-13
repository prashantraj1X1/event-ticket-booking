import { AppError } from "../errors/app-error";
import {
  eventRepository,
  EventSearchFilters,
} from "../repositories/event.repository";
import { isPrismaError } from "../utils/prisma-errors";

export type EventInput = {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
};

export const eventService = {
  async create(input: EventInput) {
    try {
      return await eventRepository.create(input);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(409, "Event code is already in use.");
      }
      throw error;
    }
  },

  listUpcoming() {
    return eventRepository.findUpcoming(new Date());
  },

  async getById(id: string) {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw new AppError(404, "Event not found.");
    }
    return event;
  },

  async update(id: string, input: EventInput) {
    try {
      return await eventRepository.update(id, input);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(409, "Event code is already in use.");
      }
      if (isPrismaError(error, "P2025")) {
        throw new AppError(404, "Event not found.");
      }
      throw error;
    }
  },

  async delete(id: string) {
    try {
      await eventRepository.delete(id);
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new AppError(404, "Event not found.");
      }
      throw error;
    }
  },

  async addSeats(id: string, seats: number) {
    try {
      return await eventRepository.addSeats(id, seats);
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new AppError(404, "Event not found.");
      }
      throw error;
    }
  },

  search(filters: EventSearchFilters) {
    if (
      filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice
    ) {
      throw new AppError(400, "minPrice cannot be greater than maxPrice.");
    }

    if (
      filters.dateFrom &&
      filters.dateTo &&
      filters.dateFrom > filters.dateTo
    ) {
      throw new AppError(400, "dateFrom cannot be later than dateTo.");
    }

    return eventRepository.search(filters);
  },
};
