import { useState } from "react";
import { Link } from "react-router";
import { getMyBookings } from "../../api/bookingsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import { EmptyState, ErrorState, LoadingBlocks } from "../../components/StatusPanels";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import CancelBookingDialog from "./CancelBookingDialog";
import { groupBookings } from "./groupBookings";
import TicketStub from "./TicketStub";

const SECTIONS = [
  { key: "upcoming", title: "Upcoming" },
  {
    key: "removed",
    title: "No longer listed",
    note: "The organiser removed this event, so this booking can’t be cancelled here.",
  },
  { key: "past", title: "Past" },
  { key: "cancelled", title: "Cancelled" },
];

export default function MyBookingsPage() {
  const { data: bookings, error, reload, updateData } = useAsync(getMyBookings);
  const [cancelling, setCancelling] = useState(null);
  const [cancelledName, setCancelledName] = useState(null);

  const handleCancelled = (cancelled) => {
    updateData((current) =>
      current.map((booking) => (booking._id === cancelled._id ? cancelled : booking))
    );
    setCancelling(null);
    setCancelledName(cancelled.eventId.name);
  };

  const renderBookings = () => {
    if (error) {
      return (
        <ErrorState
          title="Your bookings didn’t load"
          message={getErrorMessage(error)}
          onRetry={reload}
        />
      );
    }

    if (!bookings) {
      return (
        <LoadingBlocks
          label="Loading your bookings…"
          count={3}
          className="space-y-5"
          itemClass="h-52"
        />
      );
    }

    if (bookings.length === 0) {
      return (
        <EmptyState
          title="No bookings yet"
          action={
            <Button as={Link} to="/events">
              See what’s on
            </Button>
          }
        >
          Tickets you book will be kept here.
        </EmptyState>
      );
    }

    const groups = groupBookings(bookings);

    return SECTIONS.filter(({ key }) => groups[key].length > 0).map(({ key, title, note }) => (
      <section key={key} className="mb-12">
        <h2 className="mb-5 text-4xl leading-none">{title}</h2>
        <ul className="space-y-5">
          {groups[key].map((booking) => (
            <TicketStub
              key={booking._id}
              booking={booking}
              isActive={key === "upcoming"}
              note={note}
              onCancel={key === "upcoming" ? () => setCancelling(booking) : undefined}
            />
          ))}
        </ul>
      </section>
    ));
  };

  return (
    <div className="page-width pt-10 sm:pt-14">
      <title>My bookings | Box Office</title>
      <h1 className="mb-10 text-6xl leading-none font-extrabold sm:text-8xl">My bookings</h1>
      {cancelledName && (
        <Alert tone="success" className="mb-8">
          Your booking for {cancelledName} is cancelled.
        </Alert>
      )}
      {renderBookings()}
      {cancelling && (
        <CancelBookingDialog
          booking={cancelling}
          onClose={() => setCancelling(null)}
          onCancelled={handleCancelled}
        />
      )}
    </div>
  );
}
