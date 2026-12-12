import client from "./client";

export const getUpcomingEvents = async (signal) => {
  const response = await client.get("/events", { signal });
  return response.data.data.events;
};

export const searchEvents = async (params, signal) => {
  const response = await client.get("/events/search", { params, signal });
  return response.data.data.events;
};

export const createEvent = async (event) => {
  const response = await client.post("/events", event);
  return response.data.data.event;
};

export const updateEvent = async (id, updates) => {
  const response = await client.put(`/events/${id}`, updates);
  return response.data.data.event;
};

export const deleteEvent = async (id) => {
  const response = await client.delete(`/events/${id}`);
  return response.data.data.event;
};

export const addSeats = async (id, seats) => {
  const response = await client.post(`/events/${id}/seats`, { seats });
  return response.data.data.event;
};
