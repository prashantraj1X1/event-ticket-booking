import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { errorMessage } from "../lib/errors";
import type { Event } from "../types";

type EventForm = {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: string;
  seatsAvailable: string;
};

const emptyForm: EventForm = {
  code: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  price: "",
  seatsAvailable: "",
};

function localDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

export default function AdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editing, setEditing] = useState<Event | null>(null);
  const [seatAmounts, setSeatAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadEvents() {
    setError("");
    try {
      const response = await api.get<Event[]>("/events");
      setEvents(response.data);
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to load events."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  function updateForm(key: keyof EventForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function beginEdit(event: Event) {
    setEditing(event);
    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: localDateTime(event.dateTime),
      price: String(event.price),
      seatsAvailable: String(event.seatsAvailable),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const data = {
      ...form,
      dateTime: new Date(form.dateTime).toISOString(),
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editing) {
        await api.put(`/events/${editing.id}`, data);
      } else {
        await api.post("/events", data);
      }
      resetForm();
      await loadEvents();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to save this event."));
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(eventId: string) {
    setError("");
    try {
      await api.delete(`/events/${eventId}`);
      await loadEvents();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to delete this event."));
    }
  }

  async function addSeats(event: FormEvent<HTMLFormElement>, eventId: string) {
    event.preventDefault();
    setError("");
    try {
      await api.post(`/events/${eventId}/add-seats`, {
        seats: Number(seatAmounts[eventId]),
      });
      setSeatAmounts((current) => ({ ...current, [eventId]: "" }));
      await loadEvents();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to add seats."));
    }
  }

  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
        Administration
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
        Manage events
      </h1>

      <form
        className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={saveEvent}
      >
        <h2 className="text-lg font-bold text-slate-950">
          {editing ? "Edit event" : "Add an event"}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AdminInput label="Event code" value={form.code} onChange={(value) => updateForm("code", value)} required />
          <AdminInput label="Name" value={form.name} onChange={(value) => updateForm("name", value)} required />
          <AdminInput label="Venue" value={form.venue} onChange={(value) => updateForm("venue", value)} required />
          <AdminInput label="Category" value={form.category} onChange={(value) => updateForm("category", value)} required />
          <AdminInput label="Date and time" type="datetime-local" value={form.dateTime} onChange={(value) => updateForm("dateTime", value)} required />
          <AdminInput label="Price" type="number" min="0" step="0.01" value={form.price} onChange={(value) => updateForm("price", value)} required />
          <AdminInput label="Seats available" type="number" min="0" step="1" value={form.seatsAvailable} onChange={(value) => updateForm("seatsAvailable", value)} required />
        </div>
        {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
        <div className="mt-5 flex gap-3">
          <button
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={saving}
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Create event"}
          </button>
          {editing && (
            <button
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
              onClick={resetForm}
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-10">
        <h2 className="text-xl font-bold text-slate-950">Upcoming events</h2>
        {loading ? (
          <p className="py-8 text-sm text-slate-500">Loading events…</p>
        ) : events.length === 0 ? (
          <p className="py-8 text-sm text-slate-500">No upcoming events.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {events.map((event) => (
              <article
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                key={event.id}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    {event.code} · {event.category}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-950">{event.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {event.venue} · {new Date(event.dateTime).toLocaleString()} ·{" "}
                    {event.seatsAvailable} seats
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form
                    className="flex gap-2"
                    onSubmit={(submitEvent) => void addSeats(submitEvent, event.id)}
                  >
                    <input
                      aria-label={`Seats to add for ${event.name}`}
                      className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={seatAmounts[event.id] || ""}
                      onChange={(changeEvent) =>
                        setSeatAmounts((current) => ({
                          ...current,
                          [event.id]: changeEvent.target.value,
                        }))
                      }
                    />
                    <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      Add seats
                    </button>
                  </form>
                  <button
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => beginEdit(event)}
                  >
                    Edit
                  </button>
                  <button
                    className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    onClick={() => void deleteEvent(event.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  type = "text",
  min,
  step,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        type={type}
        min={min}
        step={step}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
