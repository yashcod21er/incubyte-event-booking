import { Pencil, Plus, Trash2 } from "lucide-react";
import Photo from "../../components/Photo";
import { formatShortDate, formatTicketPrice, formatTime } from "../../utils/format";
import Availability from "../events/Availability";
import CategoryLabel from "../events/CategoryLabel";
import { getEventPhoto } from "../events/eventPhoto";

const ACTIONS = [
  { name: "seats", label: "Add seats", icon: Plus },
  { name: "edit", label: "Edit", icon: Pencil },
  { name: "delete", label: "Delete", icon: Trash2, className: "text-danger" },
];

/** A table on wide screens; each row becomes a card on narrow ones. */
export default function EventTable({ events, onAction }) {
  return (
    <table className="block w-full text-left lg:table lg:overflow-hidden lg:rounded-2xl lg:bg-surface">
      <caption className="sr-only">Upcoming events</caption>
      <thead className="sr-only lg:not-sr-only lg:table-header-group">
        <tr className="border-b border-line text-sm text-muted">
          {["Event", "Date", "Price", "Seats", "Actions"].map((heading) => (
            <th key={heading} scope="col" className="px-4 py-4 font-semibold first:pl-5">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block space-y-4 lg:table-row-group">
        {events.map((event) => (
          <tr
            key={event._id}
            className="block rounded-2xl border-line bg-surface p-5 transition-colors lg:table-row lg:border-b lg:last:border-b-0 lg:hover:bg-raised/60 [&>*]:lg:px-4 [&>*]:lg:py-4"
          >
            <th scope="row" className="block font-normal lg:table-cell lg:w-full lg:pl-5!">
              <span className="flex items-center gap-4">
                <Photo
                  file={getEventPhoto(event)}
                  sizes="6rem"
                  className="h-16 w-24 shrink-0 rounded-xl"
                />
                <span className="min-w-0">
                  <span className="block font-display text-2xl leading-none font-bold wrap-anywhere">
                    {event.name}
                  </span>
                  <span className="mt-1 block text-sm wrap-anywhere text-muted">
                    <CategoryLabel category={event.category} /> at {event.venue},{" "}
                    <span translate="no">{event.eventCode}</span>
                  </span>
                </span>
              </span>
            </th>
            <td className="block pt-4 whitespace-nowrap lg:table-cell">
              {formatShortDate(event.dateTime)}
              <span className="text-muted lg:block"> {formatTime(event.dateTime)}</span>
            </td>
            <td className="mr-5 inline-block pt-1 font-semibold whitespace-nowrap tabular-nums lg:table-cell">
              {formatTicketPrice(event.ticketPrice)}
            </td>
            <td className="inline-block pt-1 whitespace-nowrap tabular-nums lg:table-cell">
              <Availability seats={event.availableSeats} />
            </td>
            <td className="block pt-4 lg:table-cell">
              <div className="flex flex-wrap gap-2 lg:flex-nowrap">
                {ACTIONS.map(({ name, label, icon: Icon, className = "" }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onAction(name, event)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-raised px-3 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-line ${className}`}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                    {label} <span className="sr-only">{event.name}</span>
                  </button>
                ))}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
