import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error";
import { eventService } from "../services/event.service";

const eventSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.string().trim().min(1),
  dateTime: z.string().datetime({ offset: true }).transform((value) => new Date(value)),
  price: z.number().finite().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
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

function sendInvalidInput(res: Response, issues: z.ZodIssue[]) {
  return res.status(400).json({
    error: "Invalid input.",
    details: issues.map(({ path, message }) => ({ path, message })),
  });
}

function getEventId(req: Request): string {
  const id = req.params.id;
  if (typeof id !== "string") {
    throw new AppError(400, "Invalid event id.");
  }
  return id;
}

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
      const event = await eventService.getById(getEventId(req));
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
      const event = await eventService.update(getEventId(req), parsed.data);
      return res.status(200).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.delete(getEventId(req));
      return res.sendStatus(204);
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
