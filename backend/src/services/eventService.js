const mongoose = require("mongoose");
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

const searchEvents = async (filters) => {
  const {
    name,
    venue,
    category,
    startDate,
    endDate,
    minPrice,
    maxPrice,
  } = filters;

  // Search only upcoming events
  const query = {
    dateTime: {
      $gt: new Date(),
    },
  };

  // Escape special regex characters in user input
  const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Search by event name
  if (name) {
    query.name = {
      $regex: escapeRegex(name.trim()),
      $options: "i",
    };
  }

  // Search by venue
  if (venue) {
    query.venue = {
      $regex: escapeRegex(venue.trim()),
      $options: "i",
    };
  }

  // Filter by category
  if (category) {
    const normalizedCategory = category.trim().toLowerCase();

    const allowedCategories = [
      "concert",
      "conference",
      "sports",
      "workshop",
      "theatre",
      "comedy",
    ];

    if (!allowedCategories.includes(normalizedCategory)) {
      const error = new Error("Invalid event category");
      error.statusCode = 400;
      throw error;
    }

    query.category = normalizedCategory;
  }

  // Filter by minimum and maximum price
  const hasMinPrice = minPrice !== undefined && minPrice !== "";
  const hasMaxPrice = maxPrice !== undefined && maxPrice !== "";

  if (hasMinPrice || hasMaxPrice) {
    query.ticketPrice = {};

    if (hasMinPrice) {
      const min = Number(minPrice);

      if (!Number.isFinite(min) || min < 0) {
        const error = new Error("Invalid minimum price");
        error.statusCode = 400;
        throw error;
      }

      query.ticketPrice.$gte = min;
    }

    if (hasMaxPrice) {
      const max = Number(maxPrice);

      if (!Number.isFinite(max) || max < 0) {
        const error = new Error("Invalid maximum price");
        error.statusCode = 400;
        throw error;
      }

      query.ticketPrice.$lte = max;
    }

    if (
      hasMinPrice &&
      hasMaxPrice &&
      Number(minPrice) > Number(maxPrice)
    ) {
      const error = new Error(
        "Minimum price cannot exceed maximum price"
      );
      error.statusCode = 400;
      throw error;
    }
  }

  // Filter by date range
  const hasStartDate = startDate !== undefined && startDate !== "";
  const hasEndDate = endDate !== undefined && endDate !== "";

  if (hasStartDate || hasEndDate) {
    if (!query.dateTime) {
      query.dateTime = {};
    }

    if (hasStartDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        const error = new Error("Invalid start date");
        error.statusCode = 400;
        throw error;
      }

      query.dateTime.$gte = start;
    }

    if (hasEndDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        const error = new Error("Invalid end date");
        error.statusCode = 400;
        throw error;
      }

      query.dateTime.$lte = end;
    }

    if (
      hasStartDate &&
      hasEndDate &&
      new Date(startDate) > new Date(endDate)
    ) {
      const error = new Error(
        "Start date cannot be after end date"
      );
      error.statusCode = 400;
      throw error;
    }
  }

  // Fetch matching events
  return await Event.find(query).sort({
    dateTime: 1,
  });
};
const updateEvent = async (eventId, updates) => {
  const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  };

  // Validate event ID
  if (!mongoose.isValidObjectId(eventId)) {
    throw createError("Invalid event ID", 400);
  }

  // Validate request body
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates)
  ) {
    throw createError("Invalid update data", 400);
  }

  // Only allow these fields to be updated
  const allowedFields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "ticketPrice",
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      updateData[field] = updates[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw createError("No valid fields provided", 400);
  }

  // Normalize input
  if (typeof updateData.eventCode === "string") {
    updateData.eventCode = updateData.eventCode.trim().toUpperCase();
  }

  if (typeof updateData.name === "string") {
    updateData.name = updateData.name.trim();
  }

  if (typeof updateData.venue === "string") {
    updateData.venue = updateData.venue.trim();
  }

  if (typeof updateData.category === "string") {
    updateData.category = updateData.category.trim().toLowerCase();
  }

  try {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!event) {
      throw createError("Event not found", 404);
    }

    return event;

  } catch (error) {
    if (error.code === 11000) {
      throw createError("Event code already exists", 409);
    }

    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      throw createError(error.message, 400);
    }

    throw error;
  }
};
const deleteEvent = async (eventId) => {
  // Validate ID
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  // Find and delete event
  const event = await Event.findByIdAndDelete(eventId);

  // Check if event exists
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};
const addSeats = async (eventId, seats) => {
  // Validate event ID
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  // Validate seat quantity
  if (
    !Number.isInteger(seats) ||
    seats <= 0
  ) {
    const error = new Error(
      "Seats must be a positive whole number"
    );
    error.statusCode = 400;
    throw error;
  }

  // Atomically increase available seats
  const event = await Event.findByIdAndUpdate(
    eventId,
    {
      $inc: {
        availableSeats: seats,
      },
    },
    {
      new: true,
    }
  );

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};
module.exports = {createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats};
