process.env.JWT_SECRET = "test-secret";

const os = require("node:os");
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../src/app");
const User = require("../../src/models/User");
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");

let mongoServer;
let user;
let userToken;
let event;

jest.setTimeout(30000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os },
  });
});

beforeEach(async () => {
  user = await User.create({
    name: "Yash Hogade",
    email: "yash@example.com",
    passwordHash: "test-password-hash",
    role: "user",
  });

  userToken = jwt.sign(
    {
      userId: user._id.toString(),
      role: "user",
    },
    process.env.JWT_SECRET
  );

  event = await Event.create({
    eventCode: "EVT301",
    name: "Coldplay Concert",
    venue: "Pune",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 2500,
    availableSeats: 10,
  });
});

afterEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({}),
  ]);
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("POST /api/events/:id/book", () => {

  test("should successfully book tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    expect(response.body.data.booking.tickets).toBe(2);
    expect(response.body.data.booking.totalPrice).toBe(5000);
    expect(response.body.data.booking.status).toBe("confirmed");

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.availableSeats).toBe(8);

    const savedBooking = await Booking.findOne({
      userId: user._id,
      eventId: event._id,
    });

    expect(savedBooking).not.toBeNull();
  });

  test("should reject zero tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject negative tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: -2 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject decimal ticket quantities", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2.5 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject booking more tickets than available", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 15 });

    expect(response.statusCode).toBe(409);
  });

  test("should reject booking a past event", async () => {
    await Event.findByIdAndUpdate(event._id, {
      dateTime: new Date(Date.now() - 86400000),
    });

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(401);
  });
});
describe("GET /api/bookings/me", () => {

  test("should return bookings of logged-in user", async () => {
    const otherUser = await User.create({
      name: "Rahul",
      email: "rahul@example.com",
      passwordHash: "test-password-hash",
      role: "user",
    });

    // Booking belonging to logged-in user
    await Booking.create({
      userId: user._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "confirmed",
    });

    // Booking belonging to another user
    await Booking.create({
      userId: otherUser._id,
      eventId: event._id,
      tickets: 3,
      totalPrice: 7500,
      status: "confirmed",
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data.bookings).toHaveLength(1);

    expect(response.body.data.bookings[0].tickets).toBe(2);

    expect(response.body.data.bookings[0].eventId.name)
      .toBe("Coldplay Concert");
  });

  test("should return empty array when user has no bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.bookings).toEqual([]);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/bookings/me");

    expect(response.statusCode).toBe(401);
  });

});
describe("POST /api/bookings/:id/cancel", () => {

  test("should allow user to cancel their booking and restore seats", async () => {
    const booking = await Booking.create({
      userId: user._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "confirmed",
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.booking.status).toBe("cancelled");

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.availableSeats).toBe(12);
  });

  test("should reject cancellation by another user", async () => {
    const otherUser = await User.create({
      name: "Rahul",
      email: "rahul@example.com",
      passwordHash: "test-password-hash",
      role: "user",
    });

    const booking = await Booking.create({
      userId: otherUser._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "confirmed",
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(404);
  });

  test("should reject cancellation after event starts", async () => {
    const booking = await Booking.create({
      userId: user._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "confirmed",
    });

    await Event.findByIdAndUpdate(event._id, {
      dateTime: new Date(Date.now() - 1000),
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(400);

    const unchangedEvent = await Event.findById(event._id);

    expect(unchangedEvent.availableSeats).toBe(10);
  });

  test("should reject cancelling an already cancelled booking", async () => {
    const booking = await Booking.create({
      userId: user._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "cancelled",
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(409);
  });

  test("should reject unauthenticated requests", async () => {
    const booking = await Booking.create({
      userId: user._id,
      eventId: event._id,
      tickets: 2,
      totalPrice: 5000,
      status: "confirmed",
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`);

    expect(response.statusCode).toBe(401);
  });

});