import { toDateTimeInput } from "../../utils/dates";

const EMPTY_EVENT = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  availableSeats: "",
};

export const toFormValues = (event) =>
  event
    ? {
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: toDateTimeInput(event.dateTime),
        ticketPrice: String(event.ticketPrice),
      }
    : EMPTY_EVENT;

/** Seats are left out when editing, because the API only changes them by adding. */
export const toEventPayload = ({ availableSeats, ...values }) => ({
  eventCode: values.eventCode.trim(),
  name: values.name.trim(),
  venue: values.venue.trim(),
  category: values.category,
  dateTime: new Date(values.dateTime).toISOString(),
  ticketPrice: Number(values.ticketPrice),
  ...(availableSeats !== undefined && { availableSeats: Number(availableSeats) }),
});

export const isWholeNumber = (value, minimum) =>
  /^\d+$/.test(value.trim()) && Number(value) >= minimum;

export const validateEvent = (values) => {
  const errors = {};

  if (!values.eventCode.trim()) errors.eventCode = "Enter an event code.";
  if (!values.name.trim()) errors.name = "Enter the event name.";
  if (!values.venue.trim()) errors.venue = "Enter the venue.";
  if (!values.category) errors.category = "Choose a category.";

  if (!values.dateTime) {
    errors.dateTime = "Choose a date and time.";
  } else if (new Date(values.dateTime) <= new Date()) {
    errors.dateTime = "Choose a time in the future.";
  }

  if (values.ticketPrice.trim() === "" || !(Number(values.ticketPrice) >= 0)) {
    errors.ticketPrice = "Enter a price, or 0 if it is free.";
  }

  if (values.availableSeats !== undefined && !isWholeNumber(values.availableSeats, 0)) {
    errors.availableSeats = "Enter a whole number of seats.";
  }

  return errors;
};
