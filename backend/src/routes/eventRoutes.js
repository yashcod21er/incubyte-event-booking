const express = require("express");

const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
} = require("../controllers/eventController");
const {
  bookTickets,
} = require("../controllers/bookingController");
const authenticate = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/authorizeAdmin");

const router = express.Router();

// Create event - Admin only
router.post(
  "/",
  authenticate,
  authorizeAdmin,
  createEvent
);

// Search events - Authenticated users
router.get(
  "/search",
  authenticate,
  searchEvents
);

// View upcoming events
router.get(
  "/",
  authenticate,
  getUpcomingEvents
);

router.put(
  "/:id",
  authenticate,
  authorizeAdmin,
  updateEvent
);

router.post(
  "/:id/seats",
  authenticate,
  authorizeAdmin,
  addSeats,
);

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEvent
);

router.post(
  "/:id/book",
  authenticate,
  bookTickets
);
module.exports = router;
