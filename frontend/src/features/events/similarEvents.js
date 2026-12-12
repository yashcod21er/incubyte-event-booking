const MAX_SIMILAR = 4;

/** Other events with seats left: the same category first, then the soonest. */
export const getSimilarEvents = (event, events) => {
  const others = events.filter(({ _id, availableSeats }) => _id !== event._id && availableSeats > 0);
  const isSameCategory = ({ category }) => category === event.category;

  return [
    ...others.filter(isSameCategory),
    ...others.filter((other) => !isSameCategory(other)),
  ].slice(0, MAX_SIMILAR);
};
