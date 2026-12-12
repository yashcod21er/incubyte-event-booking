const getGroup = ({ status, eventId: event }, now) => {
  if (status === "cancelled") return "cancelled";
  if (!event) return "removed";
  return new Date(event.dateTime) > now ? "upcoming" : "past";
};

/**
 * Sorts bookings into the page's sections. The API fills `eventId` with the
 * event itself, or null once an admin has deleted that event.
 */
export const groupBookings = (bookings, now = new Date()) => {
  const groups = { upcoming: [], removed: [], past: [], cancelled: [] };

  bookings.forEach((booking) => groups[getGroup(booking, now)].push(booking));
  groups.upcoming.sort(
    (a, b) => new Date(a.eventId.dateTime) - new Date(b.eventId.dateTime)
  );

  return groups;
};
