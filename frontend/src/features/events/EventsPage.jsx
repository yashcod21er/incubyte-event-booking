import { useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router";
import { getUpcomingEvents, searchEvents } from "../../api/eventsApi";
import Button from "../../components/Button";
import { EmptyState, ErrorState, LoadingBlocks } from "../../components/StatusPanels";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import { pluralise } from "../../utils/format";
import EventFilters from "./EventFilters";
import EventGrid from "./EventGrid";
import FeaturedEvent from "./FeaturedEvent";
import { EMPTY_FILTERS, hasFilters, readFilters, toApiParams, toSearchParams } from "./filters";
import { GRID_CLASS } from "./gridClass";

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const resultsRef = useRef(null);
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const isFiltered = hasFilters(filters);

  const loadMatches = useCallback(
    async (signal) => (hasFilters(filters) ? searchEvents(toApiParams(filters), signal) : null),
    [filters]
  );

  // The featured event needs the full list even while a search is showing.
  const upcoming = useAsync(getUpcomingEvents);
  const matches = useAsync(loadMatches);

  const { error, isLoading, reload } = isFiltered ? matches : upcoming;
  const events = isFiltered ? (matches.data ?? upcoming.data) : upcoming.data;

  const applyFilters = (next) => setSearchParams(toSearchParams(next), { preventScrollReset: true });
  const showResults = () => resultsRef.current.scrollIntoView({ block: "start" });

  const renderEvents = () => {
    if (error) {
      return (
        <ErrorState title="Events didn’t load" message={getErrorMessage(error)} onRetry={reload} />
      );
    }

    if (!events) {
      return (
        <LoadingBlocks label="Loading events…" count={8} className={GRID_CLASS} itemClass="h-96" />
      );
    }

    if (events.length === 0) {
      return isFiltered ? (
        <EmptyState
          title="No events match"
          action={<Button onClick={() => applyFilters(EMPTY_FILTERS)}>Show all events</Button>}
        >
          Try a wider date range, a different category or a shorter name.
        </EmptyState>
      ) : (
        <EmptyState title="Nothing on sale yet">
          There are no upcoming events. New ones appear here as soon as they are added.
        </EmptyState>
      );
    }

    return <EventGrid events={events} />;
  };

  return (
    <>
      <title>What’s on | Box Office</title>
      <h1 className="sr-only">What’s on</h1>
      {upcoming.data?.length > 0 ? (
        <FeaturedEvent events={upcoming.data} />
      ) : (
        <div className="h-28 bg-surface" />
      )}
      <div className="page-width">
        <EventFilters filters={filters} onApply={applyFilters} onSearch={showResults} />
        <section ref={resultsRef} className="mt-14">
          <div className="mb-6 flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex flex-wrap items-baseline gap-x-4">
              <h2 className="text-5xl leading-none">
                {isFiltered ? "Matching events" : "All upcoming events"}
              </h2>
              <p aria-live="polite" className="text-muted">
                {events && !isLoading && !error && pluralise(events.length, "event")}
              </p>
            </div>
            {isFiltered && (
              <Button variant="secondary" onClick={() => applyFilters(EMPTY_FILTERS)}>
                Clear filters
              </Button>
            )}
          </div>
          <div
            aria-busy={isLoading}
            className={`transition-opacity ${isLoading && events ? "opacity-50" : ""}`}
          >
            {renderEvents()}
          </div>
        </section>
      </div>
    </>
  );
}
