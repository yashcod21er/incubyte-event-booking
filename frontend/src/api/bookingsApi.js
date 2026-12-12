import client from "./client";

export const bookTickets = async (eventId, tickets) => {
  const response = await client.post(`/events/${eventId}/book`, { tickets });
  return response.data.data.booking;
};

export const getMyBookings = async (signal) => {
  const response = await client.get("/bookings/me", { signal });
  return response.data.data.bookings;
};

export const cancelBooking = async (id) => {
  const response = await client.post(`/bookings/${id}/cancel`);
  return response.data.data.booking;
};
