import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { bookTickets } from "../../api/bookingsApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import { useSubmit } from "../../hooks/useSubmit";
import { formatPrice, pluralise } from "../../utils/format";
import QuantityStepper from "./QuantityStepper";
import { getQuantityError } from "./ticketQuantity";

const panelClass = "rounded-2xl border border-line bg-surface p-6 sm:p-7";

function Confirmation({ booking, onBookMore }) {
  return (
    <div role="status" className="rounded-2xl bg-sun p-6 text-night sm:p-7">
      <CircleCheck aria-hidden="true" className="mb-4 size-10" />
      <h2 className="text-5xl leading-none font-extrabold">You’re booked</h2>
      <p className="mt-4 text-lg">
        {pluralise(booking.tickets, "ticket")}, {formatPrice(booking.totalPrice)} in total.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button as={Link} to="/bookings" variant="dark">
          View my bookings
        </Button>
        <Button variant="onSun" onClick={onBookMore}>
          Book more
        </Button>
      </div>
    </div>
  );
}

/** Books tickets for an event. `onSeatsChanged` asks the page for fresh numbers. */
export default function BookingPanel({ event, onSeatsChanged }) {
  const [quantity, setQuantity] = useState("1");
  const [quantityError, setQuantityError] = useState();
  const [booking, setBooking] = useState(null);

  const { submit, isSubmitting, error } = useSubmit(async () => {
    try {
      setBooking(await bookTickets(event._id, Number(quantity)));
      setQuantity("1");
    } finally {
      onSeatsChanged();
    }
  });

  if (booking) {
    return <Confirmation booking={booking} onBookMore={() => setBooking(null)} />;
  }

  if (event.availableSeats === 0) {
    return (
      <div className={panelClass}>
        {error && <Alert className="mb-5">{error}</Alert>}
        <h2 className="text-4xl leading-none">Sold out</h2>
        <p className="mt-3 text-muted">
          Seats return to sale when someone cancels, so it can be worth checking again.
        </p>
      </div>
    );
  }

  const isValid = !getQuantityError(quantity, event.availableSeats);

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    const nextError = getQuantityError(quantity, event.availableSeats);
    setQuantityError(nextError);

    if (!nextError) {
      submit();
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className={panelClass}>
      <h2 className="mb-6 text-4xl leading-none">Book tickets</h2>
      {error && <Alert className="mb-5">{error}</Alert>}
      <QuantityStepper
        label="Tickets"
        value={quantity}
        max={event.availableSeats}
        error={quantityError}
        onChange={(value) => {
          setQuantity(value);
          setQuantityError(undefined);
        }}
      />
      <div className="my-6 flex items-baseline justify-between border-t border-dashed border-muted pt-5">
        <span className="text-lg font-semibold">Total</span>
        <output className="font-display text-5xl leading-none font-extrabold">
          {isValid ? formatPrice(event.ticketPrice * Number(quantity)) : "–"}
        </output>
      </div>
      <Button type="submit" className="w-full text-lg" isBusy={isSubmitting} busyLabel="Booking…">
        {isValid ? `Book ${pluralise(Number(quantity), "ticket")}` : "Book tickets"}
      </Button>
    </form>
  );
}
