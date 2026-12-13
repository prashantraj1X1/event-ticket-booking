import { NextFunction, Request, Response } from "express";
import { bookingService } from "../services/booking.service";
import {
  getAuthenticatedUserId,
  getRouteParam,
} from "./request-helpers";

export const bookingController = {
  async listForUser(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.listForUser(
        getAuthenticatedUserId(req),
      );
      return res.status(200).json({ bookings });
    } catch (error) {
      return next(error);
    }
  },

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.cancel(
        getRouteParam(req, "id"),
        getAuthenticatedUserId(req),
      );
      return res.status(200).json({ booking });
    } catch (error) {
      return next(error);
    }
  },
};
