import { Armchair, ArrowLeft, CalendarDays, Clock, Hash, MapPin, Ticket } from "lucide-react";
import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router";
import { getUpcomingEvents } from "../../api/eventsApi";
import Button from "../../components/Button";
import Photo from "../../components/Photo";
import { EmptyState, ErrorState, LoadingBlocks } from "../../components/StatusPanels";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import { formatFullDate, formatTicketPrice, formatTime } from "../../utils/format";
import Availability from "./Availability";
import BookingPanel from "./BookingPanel";
import CategoryLabel from "./CategoryLabel";
import EventGrid from "./EventGrid";
import { getEventPhoto } from "./eventPhoto";
import { getSimilarEvents } from "./similarEvents";

function BackLink() {
  const { state } = useLocation();

  return (
    <Link
      to={`/events${state?.listSearch ?? ""}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-night px-4 font-semibold transition-colors hover:bg-raised"
    >
      <ArrowLeft aria-hidden="true" className="size-5" />
      All events
    </Link>
  );
}

function Fact({ icon: Icon, term, children }) {
  return (
    <div className="rounded-2xl bg-surface p-5">
      <dt className="flex items-center gap-2 text-sm text-muted">
        <Icon aria-hidden="true" className="size-5 text-sun" />
        {term}
      </dt>
      <dd className="mt-1.5 text-xl font-semibold wrap-anywhere">{children}</dd>
    </div>
  );
}

function EventDetails({ event, similarEvents, onSeatsChanged }) {
  return (
    <>
      <title>{`${event.name} | Box Office`}</title>
      <div className="relative isolate">
        <Photo
          file={getEventPhoto(event)}
          sizes="100vw"
          isPriority
          className="absolute inset-0 -z-10 size-full"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/55 to-night/25" />
        <div className="page-width flex min-h-[26rem] flex-col justify-between gap-16 pt-6 pb-10 sm:min-h-[32rem]">
          <div>
            <BackLink />
          </div>
          <div>
            <p className="text-lg">
              <CategoryLabel category={event.category} />
            </p>
            <h1 className="mt-2 max-w-5xl text-6xl leading-[0.9] font-extrabold wrap-anywhere sm:text-8xl">
              {event.name}
            </h1>
          </div>
        </div>
      </div>
      <div className="page-width grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Fact icon={CalendarDays} term="Date">
            {formatFullDate(event.dateTime)}
          </Fact>
          <Fact icon={Clock} term="Starts">
            {formatTime(event.dateTime)}
          </Fact>
          <Fact icon={MapPin} term="Venue">
            {event.venue}
          </Fact>
          <Fact icon={Armchair} term="Seats">
            <Availability seats={event.availableSeats} />
          </Fact>
          <Fact icon={Ticket} term="Ticket price">
            {formatTicketPrice(event.ticketPrice)}
          </Fact>
          <Fact icon={Hash} term="Event code">
            <span translate="no">{event.eventCode}</span>
          </Fact>
        </dl>
        <BookingPanel event={event} onSeatsChanged={onSeatsChanged} />
      </div>
      {similarEvents.length > 0 && (
        <section className="page-width mt-20">
          <h2 className="mb-6 text-5xl leading-none">You might also like</h2>
          <EventGrid events={similarEvents} />
        </section>
      )}
    </>
  );
}

function EventDetailsView({ id }) {
  // The API has no single-event endpoint, so pick the event out of the list.
  const loadEvent = useCallback(
    async (signal) => {
      const events = await getUpcomingEvents(signal);
      const event = events.find(({ _id }) => _id === id);
      return { event, similarEvents: event ? getSimilarEvents(event, events) : [] };
    },
    [id]
  );

  const { data, error, reload } = useAsync(loadEvent);

  // Stays up even if a later refresh fails, so it never hides a confirmation.
  if (data?.event) {
    return (
      <EventDetails
        event={data.event}
        similarEvents={data.similarEvents}
        onSeatsChanged={reload}
      />
    );
  }

  const renderStatus = () => {
    if (error) {
      return (
        <ErrorState
          title="This event didn’t load"
          message={getErrorMessage(error)}
          onRetry={reload}
        />
      );
    }

    if (!data) {
      return <LoadingBlocks label="Loading event…" itemClass="h-96" />;
    }

    return (
      <EmptyState
        title="This event isn’t on sale"
        action={
          <Button as={Link} to="/events">
            See what’s on
          </Button>
        }
      >
        It may have started already or been removed.
      </EmptyState>
    );
  };

  return (
    <div className="page-width space-y-6 pt-6">
      <BackLink />
      {renderStatus()}
    </div>
  );
}

export default function EventDetailsPage() {
  const { id } = useParams();
  return <EventDetailsView key={id} id={id} />;
}
