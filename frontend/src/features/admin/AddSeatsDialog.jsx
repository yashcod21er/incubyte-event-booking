import { addSeats } from "../../api/eventsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Field from "../../components/Field";
import { useForm } from "../../hooks/useForm";
import { useSubmit } from "../../hooks/useSubmit";
import { pluralise } from "../../utils/format";
import { isWholeNumber } from "./eventForm";

const validateSeats = ({ seats }) =>
  isWholeNumber(seats, 1) ? {} : { seats: "Enter a whole number, 1 or more." };

export default function AddSeatsDialog({ event, onClose, onSaved }) {
  const { submit, isSubmitting, error } = useSubmit(async ({ seats }) => {
    const updated = await addSeats(event._id, Number(seats));
    onSaved(`${updated.name} now has ${pluralise(updated.availableSeats, "seat")} available.`);
  });

  const { fieldProps, handleSubmit } = useForm({
    initialValues: { seats: "" },
    validate: validateSeats,
    onSubmit: submit,
  });

  return (
    <Dialog title={`Add seats to ${event.name}`} onClose={onClose}>
      <form noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
        <p>{pluralise(event.availableSeats, "seat")} available now. Seats can’t be taken away later.</p>
        {error && <Alert>{error}</Alert>}
        <Field
          label="Seats to add"
          type="number"
          min="1"
          inputMode="numeric"
          {...fieldProps("seats")}
        />
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" isBusy={isSubmitting} busyLabel="Adding…">
            Add seats
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
