import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router";
import Button from "../../components/Button";
import Photo from "../../components/Photo";
import { formatShortDate, formatTicketPrice, formatTime } from "../../utils/format";
import Availability from "./Availability";
import CategoryLabel from "./CategoryLabel";
import { getEventPhoto } from "./eventPhoto";

/** The soonest event that still has seats, or the soonest of all. */
const getFeatured = (events) => events.find((event) => event.availableSeats > 0) ?? events[0];

export default function FeaturedEvent({ events }) {
  const event = getFeatured(events);

  return (
    <section aria-label="Next event" className="relative isolate overflow-hidden">
      <Photo
        key={event._id}
        file={getEventPhoto(event)}
        sizes="100vw"
        isPriority
        className="absolute inset-0 -z-10 size-full"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/35 to-night/10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/80 to-transparent to-70%" />
      <div className="page-width flex min-h-[30rem] flex-col justify-end pt-24 pb-28 sm:min-h-[34rem]">
        <p className="text-lg font-semibold">
          Up next: <CategoryLabel category={event.category} />
        </p>
        <h2 className="mt-2 max-w-4xl text-6xl leading-[0.9] font-extrabold wrap-anywhere sm:text-8xl">
          {event.name}
        </h2>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-lg">
          <p className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-5 text-sun" />
            {formatShortDate(event.dateTime)}, {formatTime(event.dateTime)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-5 text-sun" />
            {event.venue}
          </p>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button as={Link} to={`/events/${event._id}`} className="px-7 text-lg">
            {event.availableSeats > 0 ? "Book tickets" : "View event"}
          </Button>
          <p>
            <span className="mr-3 font-display text-3xl font-bold">{formatTicketPrice(event.ticketPrice)}</span>
            <Availability seats={event.availableSeats} />
          </p>
        </div>
      </div>
    </section>
  );
}
