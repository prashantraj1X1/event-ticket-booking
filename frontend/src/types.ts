export type UserRole = "USER" | "ADMIN";

export type Event = {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
};

export type Booking = {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: "CONFIRMED" | "CANCELLED";
  event: Event;
};
