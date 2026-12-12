import { CalendarDays, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router";
import Photo from "../../components/Photo";
import { formatDay, formatMonth, formatTicketPrice, formatTime, formatWeekday } from "../../utils/format";
import Availability from "./Availability";
import CategoryLabel from "./CategoryLabel";
import { getEventPhoto } from "./eventPhoto";

export default function EventCard({ event }) {
  const { search } = useLocation();
  const isSoldOut = event.availableSeats === 0;

  return (
    <Link
      to={`/events/${event._id}`}
      state={{ listSearch: search }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface transition-[translate,background-color] duration-200 hover:-translate-y-1 hover:bg-raised"
    >
      <div className="relative aspect-3/2 overflow-hidden">
        <Photo
          file={getEventPhoto(event)}
          sizes="(min-width: 80rem) 20rem, (min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
          className={`size-full transition-transform duration-500 group-hover:scale-105 ${
            isSoldOut ? "grayscale" : ""
          }`}
        />
        <p className="absolute top-3 left-3 min-w-14 rounded-xl bg-night px-2.5 pt-2 pb-1.5 text-center font-display leading-none">
          <span className="block text-3xl leading-none font-extrabold">{formatDay(event.dateTime)}</span>{" "}
          <span className="block text-base font-semibold text-sun">{formatMonth(event.dateTime)}</span>
        </p>
      </div>
      <div className="flex grow flex-col p-5">
        <p className="text-sm">
          <CategoryLabel category={event.category} />
        </p>
        <h3 className="mt-1 text-3xl leading-none text-pretty wrap-anywhere">{event.name}</h3>
        <p className="mt-3 flex gap-2 text-muted">
          <CalendarDays aria-hidden="true" className="mt-1 size-4 shrink-0" />
          {formatWeekday(event.dateTime)}, {formatTime(event.dateTime)}
        </p>
        <p className="mt-1 mb-5 flex gap-2 text-muted">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
          <span className="min-w-0 wrap-anywhere">{event.venue}</span>
        </p>
        <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-line pt-4">
          <p className="font-display text-3xl leading-none font-bold">{formatTicketPrice(event.ticketPrice)}</p>
          <p className="text-right text-sm text-muted">
            <Availability seats={event.availableSeats} />
          </p>
        </div>
      </div>
    </Link>
  );
}
