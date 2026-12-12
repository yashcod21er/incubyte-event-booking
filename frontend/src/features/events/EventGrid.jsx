import EventCard from "./EventCard";
import { GRID_CLASS } from "./gridClass";

export default function EventGrid({ events }) {
  return (
    <ul className={GRID_CLASS}>
      {events.map((event) => (
        <li key={event._id}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}
