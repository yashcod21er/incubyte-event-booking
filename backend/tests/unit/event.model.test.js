const Event = require("../../src/models/Event");

describe("Event Model", () => {
  const validEvent = {
    eventCode: "EVT001",
    name: "Coldplay Concert",
    venue: "Pune",
    category: "concert",
    dateTime: new Date("2027-01-15T18:00:00Z"),
    ticketPrice: 2500,
    availableSeats: 500,
  };

  test("should accept valid event data", () => {
    const event = new Event(validEvent);

    expect(event.validateSync()).toBeUndefined();
  });

  test("should reject event without event code", () => {
    const event = new Event({
      ...validEvent,
      eventCode: undefined,
    });

    expect(event.validateSync()).toBeDefined();
  });

  test("should reject invalid category", () => {
    const event = new Event({
      ...validEvent,
      category: "gaming",
    });

    expect(event.validateSync()).toBeDefined();
  });

  test("should reject negative ticket price", () => {
    const event = new Event({
      ...validEvent,
      ticketPrice: -100,
    });

    expect(event.validateSync()).toBeDefined();
  });

  test("should reject negative available seats", () => {
    const event = new Event({
      ...validEvent,
      availableSeats: -5,
    });

    expect(event.validateSync()).toBeDefined();
  });

  test("should reject decimal available seats", () => {
    const event = new Event({
      ...validEvent,
      availableSeats: 10.5,
    });

    expect(event.validateSync()).toBeDefined();
  });
});