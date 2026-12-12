const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/authorizeAdmin");
const {
  createEvent,
  getUpcomingEvents,
} = require("../controllers/eventController");

const router = express.Router();

router.get("/", authenticate, getUpcomingEvents);
router.post("/", authenticate, authorizeAdmin, createEvent);

module.exports = router;
