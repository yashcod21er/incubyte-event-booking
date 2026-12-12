const bookingService = require("../services/bookingService");

const bookTickets = async (req, res, next) => {
  try {
    const booking = await bookingService.bookTickets(
      req.params.id,
      req.user.userId,
      req.body.tickets
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: {
        booking,
      },
    });

  } catch (error) {
    return next(error);
  }
};
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      data: {
        bookings,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.params.id,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: { booking },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
