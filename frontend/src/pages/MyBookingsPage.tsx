import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { errorMessage } from "../lib/errors";
import type { Booking } from "../types";

const currency = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function loadBookings() {
    setError("");
    try {
      const response = await api.get<{ bookings: Booking[] }>("/bookings/me");
      setBookings(response.data.bookings);
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to load your bookings."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function cancelBooking(event: FormEvent<HTMLFormElement>, bookingId: string) {
    event.preventDefault();
    setError("");
    setCancellingId(bookingId);
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      await loadBookings();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to cancel this booking."));
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
        Your plans
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
        My bookings
      </h1>
      {error && <p className="mt-5 text-sm text-red-700" role="alert">{error}</p>}
      {loading ? (
        <p className="py-12 text-sm text-slate-500">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          You don’t have any bookings yet.
        </p>
      ) : (
        <div className="mt-7 space-y-4">
          {bookings.map((booking) => {
            const canCancel =
              booking.status === "CONFIRMED" &&
              new Date(booking.event.dateTime).getTime() > Date.now();
            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-slate-950">
                      {booking.event.name}
                    </h2>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        booking.status === "CONFIRMED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {booking.event.venue} ·{" "}
                    {new Date(booking.event.dateTime).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} ·{" "}
                    {currency.format(booking.totalPrice)}
                  </p>
                </div>
                {canCancel && (
                  <form onSubmit={(event) => void cancelBooking(event, booking.id)}>
                    <button
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? "Cancelling…" : "Cancel booking"}
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
