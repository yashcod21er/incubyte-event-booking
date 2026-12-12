const express = require("express");

const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent
} = require("../controllers/eventController");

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

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEvent
);

module.exports = router;
