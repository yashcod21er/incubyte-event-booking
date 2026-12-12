import { Armchair, CalendarDays, Plus, Ticket } from "lucide-react";
import { useState } from "react";
import { getUpcomingEvents } from "../../api/eventsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import { EmptyState, ErrorState, LoadingBlocks } from "../../components/StatusPanels";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import { formatNumber } from "../../utils/format";
import AddSeatsDialog from "./AddSeatsDialog";
import DeleteEventDialog from "./DeleteEventDialog";
import EventFormDialog from "./EventFormDialog";
import EventTable from "./EventTable";

const DIALOGS = {
  create: EventFormDialog,
  edit: EventFormDialog,
  seats: AddSeatsDialog,
  delete: DeleteEventDialog,
};

function Summary({ events }) {
  const figures = [
    { icon: CalendarDays, label: "Upcoming events", value: events.length },
    {
      icon: Armchair,
      label: "Seats available",
      value: events.reduce((total, event) => total + event.availableSeats, 0),
    },
    {
      icon: Ticket,
      label: "Sold out",
      value: events.filter((event) => event.availableSeats === 0).length,
    },
  ];

  return (
    <dl className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
      {figures.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex flex-col-reverse rounded-2xl bg-surface p-5 first:col-span-2 sm:p-6 lg:first:col-span-1"
        >
          <dt className="mt-2 flex items-center gap-2 text-muted">
            <Icon aria-hidden="true" className="size-5 text-sun" />
            {label}
          </dt>
          <dd className="font-display text-6xl leading-none font-extrabold">{formatNumber(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AdminPage() {
  const { data: events, error, reload } = useAsync(getUpcomingEvents);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);

  const openDialog = (name, event) => {
    setMessage(null);
    setDialog({ name, event });
  };

  const handleSaved = (nextMessage) => {
    setDialog(null);
    setMessage(nextMessage);
    reload();
  };

  const renderEvents = () => {
    if (error) {
      return (
        <ErrorState
          title="Events didn’t load"
          message={getErrorMessage(error)}
          onRetry={reload}
        />
      );
    }

    if (!events) {
      return (
        <LoadingBlocks label="Loading events…" count={5} className="space-y-4" itemClass="h-24" />
      );
    }

    if (events.length === 0) {
      return (
        <EmptyState title="No upcoming events">
          Create an event to put its tickets on sale.
        </EmptyState>
      );
    }

    return (
      <>
        <Summary events={events} />
        <EventTable events={events} onAction={openDialog} />
      </>
    );
  };

  const ActiveDialog = dialog && DIALOGS[dialog.name];

  return (
    <div className="page-width pt-10 sm:pt-14">
      <title>Manage events | Box Office</title>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <h1 className="text-6xl leading-none font-extrabold sm:text-8xl">Manage events</h1>
        <Button onClick={() => openDialog("create")}>
          <Plus aria-hidden="true" className="size-5" />
          Create event
        </Button>
      </div>
      {message && (
        <Alert tone="success" className="mb-8">
          {message}
        </Alert>
      )}
      {renderEvents()}
      {ActiveDialog && (
        <ActiveDialog event={dialog.event} onClose={() => setDialog(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}
