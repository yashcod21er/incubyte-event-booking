const eventService = require("../services/eventService");

const createEvent = async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);

    return res.status(201).json({
      success: true,
      data: { event },
    });
  } catch (error) {
    return next(error);
  }
};

const getUpcomingEvents = async (req, res, next) => {
  try {
    const events = await eventService.getUpcomingEvents();

    return res.status(200).json({
      success: true,
      data: { events },
    });
  } catch (error) {
    return next(error);
  }
};

const searchEvents = async (req, res, next) => {
  try {
    const events = await eventService.searchEvents(req.query);

    return res.status(200).json({
      success: true,
      data: {
        events,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await eventService.updateEvent(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (error) {
    return next(error);
  }
};
const deleteEvent = async (req, res, next) => {
  try {
    const event = await eventService.deleteEvent(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: { event },
    });
  } catch (error) {
    return next(error);
  }
};

const addSeats = async (req, res, next) => {
  try {
    const event = await eventService.addSeats(
      req.params.id,
      req.body.seats
    );

    return res.status(200).json({
      success: true,
      message: "Seats added successfully",
      data: { event },
    });
  } catch (error) {
    return next(error);
  }
};
module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats };
