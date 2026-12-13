import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { bookingService } from "../services/booking.service";
import { eventService } from "../services/event.service";
import {
  getAuthenticatedUserId,
  getRouteParam,
  sendInvalidInput,
} from "./request-helpers";

const eventSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.string().trim().min(1),
  dateTime: z.string().datetime({ offset: true }).transform((value) => new Date(value)),
  price: z.number().finite().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
});
const addSeatsSchema = z.object({
  seats: z.number().int().min(1),
});
const bookingSchema = z.object({
  tickets: z.number().int().min(1),
});

const priceQuerySchema = z
  .string()
  .regex(/^\d+(?:\.\d+)?$/)
  .transform(Number)
  .optional();
const dateQuerySchema = z
  .string()
  .datetime({ offset: true })
  .transform((value) => new Date(value))
  .optional();

const searchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  dateFrom: dateQuerySchema,
  dateTo: dateQuerySchema,
  minPrice: priceQuerySchema,
  maxPrice: priceQuerySchema,
});

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction) {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const event = await eventService.create(parsed.data);
      return res.status(201).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async listUpcoming(_req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.listUpcoming();
      return res.status(200).json(events);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.getById(getRouteParam(req, "id"));
      return res.status(200).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const event = await eventService.update(
        getRouteParam(req, "id"),
        parsed.data,
      );
      return res.status(200).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.delete(getRouteParam(req, "id"));
      return res.sendStatus(204);
    } catch (error) {
      return next(error);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction) {
    const parsed = addSeatsSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const event = await eventService.addSeats(
        getRouteParam(req, "id"),
        parsed.data.seats,
      );
      return res.status(200).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async book(req: Request, res: Response, next: NextFunction) {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const booking = await bookingService.create(
        getRouteParam(req, "id"),
        getAuthenticatedUserId(req),
        parsed.data.tickets,
      );
      return res.status(201).json({ booking });
    } catch (error) {
      return next(error);
    }
  },

  async search(req: Request, res: Response, next: NextFunction) {
    const parsed = searchSchema.safeParse(req.query);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const events = await eventService.search(parsed.data);
      return res.status(200).json(events);
    } catch (error) {
      return next(error);
    }
  },
};
