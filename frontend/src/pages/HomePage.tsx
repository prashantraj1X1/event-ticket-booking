import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { errorMessage } from "../lib/errors";
import type { Event } from "../types";

type Filters = {
  name: string;
  venue: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  minPrice: string;
  maxPrice: string;
};

const emptyFilters: Filters = {
  name: "",
  venue: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  minPrice: "",
  maxPrice: "",
};

const currency = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

function isStarted(event: Event): boolean {
  return new Date(event.dateTime).getTime() <= Date.now();
}

function searchParams(filters: Filters): Record<string, string> {
  const params: Record<string, string> = {};
  for (const key of ["name", "venue", "category", "minPrice", "maxPrice"] as const) {
    if (filters[key].trim()) {
      params[key] = filters[key].trim();
    }
  }
  if (filters.dateFrom) {
    params.dateFrom = new Date(`${filters.dateFrom}T00:00:00`).toISOString();
  }
  if (filters.dateTo) {
    params.dateTo = new Date(`${filters.dateTo}T23:59:59.999`).toISOString();
  }
  return params;
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  async function loadEvents(activeFilters: Filters) {
    setLoading(true);
    setError("");
    try {
      const params = searchParams(activeFilters);
      const hasFilters = Object.keys(params).length > 0;
      const response = await api.get<Event[]>(
        hasFilters ? "/events/search" : "/events",
        { params: hasFilters ? params : undefined },
      );
      setEvents(response.data);
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to load events."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents(emptyFilters);
  }, []);

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadEvents(filters);
  }

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEvent) return;

    setBookingError("");
    setBooking(true);
    try {
      await api.post(`/events/${selectedEvent.id}/book`, { tickets });
      setSelectedEvent(null);
      await loadEvents(filters);
    } catch (requestError) {
      setBookingError(errorMessage(requestError, "Unable to complete booking."));
    } finally {
      setBooking(false);
    }
  }

  function openBooking(event: Event) {
    setSelectedEvent(event);
    setTickets(1);
    setBookingError("");
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-7 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-20 -top-32 size-96 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute -bottom-48 right-1/3 size-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-indigo-300">
            Make a night of it
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
            Good things happen <span className="text-indigo-300">out there.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
            Find live music, local gatherings, and unforgettable experiences
            happening near you.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Find your next event
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
              Explore what’s on
            </h2>
          </div>
        </div>
        <form
          onSubmit={handleSearch}
          className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <FilterInput label="Name" value={filters.name} onChange={(value) => updateFilter("name", value)} />
          <FilterInput label="Venue" value={filters.venue} onChange={(value) => updateFilter("venue", value)} />
          <FilterInput label="Category" value={filters.category} onChange={(value) => updateFilter("category", value)} />
          <FilterInput label="From" type="date" value={filters.dateFrom} onChange={(value) => updateFilter("dateFrom", value)} />
          <FilterInput label="To" type="date" value={filters.dateTo} onChange={(value) => updateFilter("dateTo", value)} />
          <FilterInput label="Min price" type="number" min="0" value={filters.minPrice} onChange={(value) => updateFilter("minPrice", value)} />
          <FilterInput label="Max price" type="number" min="0" value={filters.maxPrice} onChange={(value) => updateFilter("maxPrice", value)} />
          <div className="flex items-end gap-2">
            <button className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
              Search
            </button>
            <button
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
              onClick={() => {
                setFilters(emptyFilters);
                void loadEvents(emptyFilters);
              }}
            >
              Clear
            </button>
          </div>
        </form>

        {error && <p className="mt-5 text-sm text-red-700" role="alert">{error}</p>}
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">Loading events…</p>
        ) : events.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No events match those filters.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => {
              const started = isStarted(event);
              const soldOut = event.seatsAvailable === 0;
              return (
                <article
                  key={event.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {event.category}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      {currency.format(event.price)}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-950">
                    {event.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">{event.venue}</p>
                  <p className="mt-4 text-sm text-slate-500">
                    {new Date(event.dateTime).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-7">
                    <span className="text-xs text-slate-500">
                      {soldOut ? "Sold out" : `${event.seatsAvailable} seats left`}
                    </span>
                    <button
                      className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                      disabled={soldOut || started}
                      onClick={() => openBooking(event)}
                    >
                      {started ? "Started" : soldOut ? "Sold out" : "Book"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selectedEvent && (
        <div
          className="fixed inset-0 z-20 grid place-items-center bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedEvent(null);
          }}
        >
          <section
            aria-labelledby="booking-title"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
            role="dialog"
          >
            <p className="text-sm font-semibold text-indigo-600">Reserve your spot</p>
            <h2 id="booking-title" className="mt-2 text-2xl font-bold text-slate-950">
              {selectedEvent.name}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {currency.format(selectedEvent.price)} per ticket
            </p>
            <form className="mt-6 space-y-5" onSubmit={handleBooking}>
              <label className="block text-sm font-medium text-slate-700">
                Tickets
                <select
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                  value={tickets}
                  onChange={(event) => setTickets(Number(event.target.value))}
                >
                  {Array.from({ length: selectedEvent.seatsAvailable }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="text-sm text-slate-600">Total</span>
                <strong className="text-lg text-slate-950">
                  {currency.format(selectedEvent.price * tickets)}
                </strong>
              </div>
              {bookingError && (
                <p className="text-sm text-red-700" role="alert">
                  {bookingError}
                </p>
              )}
              <div className="flex gap-3">
                <button
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                >
                  Back
                </button>
                <button
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  disabled={booking}
                >
                  {booking ? "Booking…" : "Confirm booking"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

function FilterInput({
  label,
  value,
  onChange,
  type = "text",
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: string;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <input
        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        type={type}
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
