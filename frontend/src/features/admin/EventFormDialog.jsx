import { createEvent, updateEvent } from "../../api/eventsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Field from "../../components/Field";
import { useForm } from "../../hooks/useForm";
import { useSubmit } from "../../hooks/useSubmit";
import { CATEGORIES } from "../events/categories";
import { toEventPayload, toFormValues, validateEvent } from "./eventForm";

const CATEGORY_OPTIONS = [{ value: "", label: "Choose a category" }, ...CATEGORIES];

/** Creates an event, or edits `event` when one is given. */
export default function EventFormDialog({ event, onClose, onSaved }) {
  const isEditing = Boolean(event);

  const { submit, isSubmitting, error } = useSubmit(async (values) => {
    const payload = toEventPayload(values);
    const saved = isEditing ? await updateEvent(event._id, payload) : await createEvent(payload);
    onSaved(`${saved.name} is ${isEditing ? "updated" : "on sale"}.`);
  });

  const { fieldProps, handleSubmit } = useForm({
    initialValues: toFormValues(event),
    validate: validateEvent,
    onSubmit: submit,
  });

  return (
    <Dialog title={isEditing ? `Edit ${event.name}` : "Create an event"} onClose={onClose}>
      <form noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Event code" spellCheck={false} {...fieldProps("eventCode")} />
        <Field label="Name" {...fieldProps("name")} />
        <Field label="Venue" {...fieldProps("venue")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" options={CATEGORY_OPTIONS} {...fieldProps("category")} />
          <Field label="Date and time" type="datetime-local" {...fieldProps("dateTime")} />
          <Field
            label="Ticket price (₹)"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            {...fieldProps("ticketPrice")}
          />
          {!isEditing && (
            <Field
              label="Seats"
              type="number"
              min="0"
              inputMode="numeric"
              {...fieldProps("availableSeats")}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" isBusy={isSubmitting} busyLabel="Saving…">
            {isEditing ? "Save changes" : "Create event"}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
