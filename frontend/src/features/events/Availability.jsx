import { pluralise } from "../../utils/format";

const LOW_SEATS = 10;

export default function Availability({ seats }) {
  if (seats === 0) {
    return <span className="font-semibold text-danger">Sold out</span>;
  }

  if (seats <= LOW_SEATS) {
    return <span className="font-semibold text-sun">Only {pluralise(seats, "seat")} left</span>;
  }

  return <span>{pluralise(seats, "seat")} left</span>;
}
