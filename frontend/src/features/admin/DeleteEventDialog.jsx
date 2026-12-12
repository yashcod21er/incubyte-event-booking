import { deleteEvent } from "../../api/eventsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import { useSubmit } from "../../hooks/useSubmit";

export default function DeleteEventDialog({ event, onClose, onSaved }) {
  const { submit, isSubmitting, error } = useSubmit(async () => {
    await deleteEvent(event._id);
    onSaved(`${event.name} is deleted.`);
  });

  return (
    <Dialog title={`Delete ${event.name}?`} onClose={onClose}>
      <p>
        The event goes off sale and can’t be restored. Anyone who already booked keeps a booking
        they can no longer cancel, so check with ticket holders first.
      </p>
      {error && <Alert className="mt-4">{error}</Alert>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="danger" isBusy={isSubmitting} busyLabel="Deleting…" onClick={submit}>
          Delete event
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Keep event
        </Button>
      </div>
    </Dialog>
  );
}
