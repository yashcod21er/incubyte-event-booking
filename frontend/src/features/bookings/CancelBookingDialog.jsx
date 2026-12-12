import { cancelBooking } from "../../api/bookingsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import { useSubmit } from "../../hooks/useSubmit";
import { formatShortDate, pluralise } from "../../utils/format";

export default function CancelBookingDialog({ booking, onClose, onCancelled }) {
  const { submit, isSubmitting, error } = useSubmit(async () => {
    const { status } = await cancelBooking(booking._id);
    onCancelled({ ...booking, status });
  });

  return (
    <Dialog title="Cancel this booking?" onClose={onClose}>
      <p>
        This releases your {pluralise(booking.tickets, "ticket")} for{" "}
        <strong className="font-semibold">{booking.eventId.name}</strong> on{" "}
        {formatShortDate(booking.eventId.dateTime)}. You can’t undo it.
      </p>
      {error && <Alert className="mt-4">{error}</Alert>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="danger" isBusy={isSubmitting} busyLabel="Cancelling…" onClick={submit}>
          Cancel booking
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Keep booking
        </Button>
      </div>
    </Dialog>
  );
}
