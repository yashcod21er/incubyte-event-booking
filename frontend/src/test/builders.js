const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const buildEvent = (overrides = {}) => ({
  _id: "e1",
  eventCode: "JAZZ01",
  name: "Monsoon Jazz Night",
  venue: "Phoenix Hall",
  category: "concert",
  dateTime: daysFromNow(7),
  ticketPrice: 1200,
  availableSeats: 80,
  ...overrides,
});

export const buildBooking = (overrides = {}) => ({
  _id: "b1",
  eventId: buildEvent(),
  tickets: 2,
  totalPrice: 2400,
  status: "confirmed",
  bookedAt: daysFromNow(-1),
  ...overrides,
});

export { daysFromNow };
