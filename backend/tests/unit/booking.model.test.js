const Booking = require("../../src/models/Booking");
const mongoose = require("mongoose");

describe("Booking Model", () => {
  const validBooking = {
    userId: new mongoose.Types.ObjectId(),
    eventId: new mongoose.Types.ObjectId(),
    tickets: 2,
    totalPrice: 5000,
  };

  test("should accept valid booking data", () => {
    const booking = new Booking(validBooking);

    expect(booking.validateSync()).toBeUndefined();
  });

  test("should reject missing user ID", () => {
    const booking = new Booking({
      ...validBooking,
      userId: undefined,
    });

    expect(booking.validateSync()).toBeDefined();
  });

  test("should reject missing event ID", () => {
    const booking = new Booking({
      ...validBooking,
      eventId: undefined,
    });

    expect(booking.validateSync()).toBeDefined();
  });

  test("should reject zero tickets", () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 0,
    });

    expect(booking.validateSync()).toBeDefined();
  });

  test("should reject decimal ticket quantities", () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 2.5,
    });

    expect(booking.validateSync()).toBeDefined();
  });

  test("should reject negative total price", () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: -500,
    });

    expect(booking.validateSync()).toBeDefined();
  });

  test("should default booking status to confirmed", () => {
    const booking = new Booking(validBooking);

    expect(booking.status).toBe("confirmed");
  });
});