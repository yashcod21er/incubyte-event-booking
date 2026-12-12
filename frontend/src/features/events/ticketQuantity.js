import { pluralise } from "../../utils/format";

/** Returns why a typed quantity can't be booked, or undefined when it can. */
export const getQuantityError = (value, availableSeats) => {
  if (!/^\d+$/.test(value.trim()) || Number(value) < 1) {
    return "Enter a whole number of tickets, 1 or more.";
  }

  if (Number(value) > availableSeats) {
    return `Only ${pluralise(availableSeats, "seat")} left. Choose fewer tickets.`;
  }

  return undefined;
};
