const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const bookTickets = async (eventId, userId, tickets) => {
  // 1. Validate IDs
  if (
    !mongoose.isValidObjectId(eventId) ||
    !mongoose.isValidObjectId(userId)
  ) {
    throw createError("Invalid event or user ID", 400);
  }

  // 2. Validate ticket quantity
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw createError(
      "Tickets must be a positive whole number",
      400
    );
  }

  // 3. Atomically reserve seats
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: new Date() },
      availableSeats: { $gte: tickets },
    },
    {
      $inc: { availableSeats: -tickets },
    },
    {
      new: true,
    }
  );

  // 4. Check why reservation failed
  if (!event) {
    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      throw createError("Event not found", 404);
    }

    if (existingEvent.dateTime <= new Date()) {
      throw createError("Cannot book a past event", 400);
    }

    throw createError("Not enough seats available", 409);
  }

  // 5. Calculate price using the event's current ticket price
  const totalPrice = event.ticketPrice * tickets;

  try {
    // 6. Create booking record
    const booking = await Booking.create({
      userId,
      eventId,
      tickets,
      totalPrice,
      status: "confirmed",
    });

    return booking;

  } catch (error) {
    // Restore seats if booking creation fails
    try {
      await Event.updateOne(
        { _id: eventId },
        { $inc: { availableSeats: tickets } }
      );
    } catch (rollbackError) {
      console.error("Seat restoration failed:", rollbackError);
    }

    throw error;
  }
};
const getMyBookings = async (userId) => {
  const bookings = await Booking.find({
    userId: userId,
  })
    .populate(
      "eventId",
      "eventCode name venue category dateTime ticketPrice"
    )
    .sort({ bookedAt: -1 });

  return bookings;
};

const cancelBooking = async (bookingId, userId) => {
  if (
    !mongoose.isValidObjectId(bookingId) ||
    !mongoose.isValidObjectId(userId)
  ) {
    throw createError("Invalid booking or user ID", 400);
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    userId,
  });

  if (!booking) {
    throw createError("Booking not found", 404);
  }

  if (booking.status === "cancelled") {
    throw createError("Booking is already cancelled", 409);
  }

  const event = await Event.findById(booking.eventId);

  if (!event) {
    throw createError("Event not found", 404);
  }

  if (event.dateTime <= new Date()) {
    throw createError("Cannot cancel a booking after the event starts", 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      userId,
      status: "confirmed",
    },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" }
  );

  if (!cancelledBooking) {
    const currentBooking = await Booking.findOne({ _id: bookingId, userId });

    if (!currentBooking) {
      throw createError("Booking not found", 404);
    }

    if (currentBooking.status === "cancelled") {
      throw createError("Booking is already cancelled", 409);
    }

    throw createError("Booking could not be cancelled", 409);
  }

  try {
    const restoredEvent = await Event.findByIdAndUpdate(
      booking.eventId,
      { $inc: { availableSeats: booking.tickets } },
      { returnDocument: "after" }
    );

    if (!restoredEvent) {
      throw createError("Event not found", 404);
    }
  } catch (error) {
    await Booking.updateOne(
      { _id: bookingId, userId, status: "cancelled" },
      { $set: { status: "confirmed" } }
    );

    throw error;
  }

  return cancelledBooking;
};

module.exports = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
