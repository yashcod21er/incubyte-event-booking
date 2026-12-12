const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");
const eventRoutes = require("./routes/eventRoutes");
const app = express();
const bookingRoutes = require("./routes/bookingRoutes");

// Security and request middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/events", eventRoutes);
// Health check endpoint
app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "API is running",
  });
});

app.use(errorHandler);

module.exports = app;
