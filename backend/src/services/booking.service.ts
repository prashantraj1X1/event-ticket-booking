import { AppError } from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";

export const bookingService = {
  create(eventId: string, userId: string, tickets: number) {
    return bookingRepository.transaction(async (tx) => {
      const event = await bookingRepository.findEvent(tx, eventId);
      if (!event) {
        throw new AppError(404, "Event not found.");
      }

      const now = new Date();
      if (event.dateTime <= now) {
        throw new AppError(400, "Past events cannot be booked.");
      }
      if (tickets > event.seatsAvailable) {
        throw new AppError(400, "Not enough seats are available.");
      }

      const reservation = await bookingRepository.decreaseSeats(
        tx,
        eventId,
        tickets,
        now,
      );
      if (reservation.count !== 1) {
        throw new AppError(400, "Not enough seats are available.");
      }

      return bookingRepository.create(tx, {
        userId,
        eventId,
        tickets,
        totalPrice: event.price * tickets,
      });
    });
  },

  listForUser(userId: string) {
    return bookingRepository.findForUser(userId);
  },

  cancel(bookingId: string, userId: string) {
    return bookingRepository.transaction(async (tx) => {
      const booking = await bookingRepository.findForCancellation(
        tx,
        bookingId,
      );
      if (!booking) {
        throw new AppError(404, "Booking not found.");
      }
      if (booking.userId !== userId) {
        throw new AppError(403, "You cannot cancel this booking.");
      }
      if (booking.status === "CANCELLED") {
        throw new AppError(409, "Booking is already cancelled.");
      }
      if (booking.event.dateTime <= new Date()) {
        throw new AppError(400, "Bookings cannot be cancelled after an event starts.");
      }

      const updated = await bookingRepository.markCancelled(
        tx,
        bookingId,
        userId,
      );
      if (updated.count !== 1) {
        throw new AppError(409, "Booking is already cancelled.");
      }
      await bookingRepository.increaseSeats(
        tx,
        booking.eventId,
        booking.tickets,
      );
      return bookingRepository.findById(tx, bookingId);
    });
  },
};
