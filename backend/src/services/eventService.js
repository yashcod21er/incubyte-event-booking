const Event = require("../models/Event");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createEvent = async (eventData) => {
  try {
    return await Event.create(eventData);
  } catch (error) {
    if (error.code === 11000) {
      throw createError("Event code already exists", 409);
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      throw createError(error.message, 400);
    }

    throw error;
  }
};

const getUpcomingEvents = async () => {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
};

module.exports = { createEvent, getUpcomingEvents };
