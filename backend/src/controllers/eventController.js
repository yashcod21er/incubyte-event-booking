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

module.exports = { createEvent, getUpcomingEvents };
