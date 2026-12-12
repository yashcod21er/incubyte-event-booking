const express = require("express");

const {
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/me",
  authenticate,
  getMyBookings
);

router.post(
  "/:id/cancel",
  authenticate,
  cancelBooking
);

module.exports = router;
