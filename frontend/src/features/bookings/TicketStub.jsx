import { CalendarDays, MapPin } from "lucide-react";
import Button from "../../components/Button";
import Photo from "../../components/Photo";
import { formatPrice, formatShortDate, formatTime, pluralise } from "../../utils/format";
import CategoryLabel from "../events/CategoryLabel";
import { getEventPhoto } from "../events/eventPhoto";

const notch = "absolute size-6 rounded-full bg-night";

/** One booking, drawn as a ticket. Only active bookings get a yellow stub. */
export default function TicketStub({ booking, isActive, note, onCancel }) {
  const event = booking.eventId;

  return (
    <li className="grid overflow-hidden rounded-2xl bg-surface md:grid-cols-[14rem_minmax(0,1fr)_14rem]">
      {event ? (
        <div className="relative h-36 md:h-full">
          <Photo
            file={getEventPhoto(event)}
            sizes="(min-width: 48rem) 14rem, 100vw"
            className={`absolute inset-0 size-full ${isActive ? "" : "opacity-60 grayscale"}`}
          />
        </div>
      ) : (
        <div className="hidden bg-raised md:block" />
      )}
      <div className="p-6">
        {event && (
          <p className="mb-1 text-sm">
            <CategoryLabel category={event.category} />
          </p>
        )}
        <h3 className="text-4xl leading-none wrap-anywhere">{event ? event.name : "Event removed"}</h3>
        {event && (
          <>
            <p className="mt-3 flex gap-2">
              <CalendarDays aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted" />
              {formatShortDate(event.dateTime)}, {formatTime(event.dateTime)}
            </p>
            <p className="mt-1 flex gap-2">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted" />
              <span className="min-w-0 wrap-anywhere">{event.venue}</span>
            </p>
          </>
        )}
        {note && <p className="mt-3 max-w-prose">{note}</p>}
        <p className="mt-4 text-sm text-muted">
          Booked {formatShortDate(booking.bookedAt)}
          {event && (
            <>
              , code <span translate="no">{event.eventCode}</span>
            </>
          )}
        </p>
      </div>
      <div
        className={`relative flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed p-6 md:flex-col md:items-start md:border-t-0 md:border-l-2 ${
          isActive ? "border-night bg-sun text-night" : "border-line bg-raised"
        }`}
      >
        <span aria-hidden="true" className={`${notch} -top-3 -left-3`} />
        <span
          aria-hidden="true"
          className={`${notch} -top-3 -right-3 md:top-auto md:right-auto md:-bottom-3 md:-left-3`}
        />
        <p>
          <span className="block font-display text-4xl leading-none font-extrabold">
            {pluralise(booking.tickets, "ticket")}
          </span>
          <span className="mt-1 block font-medium">{formatPrice(booking.totalPrice)} total</span>
        </p>
        {onCancel && (
          <Button variant="dark" onClick={onCancel}>
            Cancel <span className="sr-only">booking for {event.name}</span>
          </Button>
        )}
      </div>
    </li>
  );
}
