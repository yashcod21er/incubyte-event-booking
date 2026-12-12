const request = require("supertest");
const mongoose = require("mongoose");
const os = require("node:os");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../src/app");
const Event = require("../../src/models/Event");

process.env.JWT_SECRET = "test-secret";

let mongoServer;
const userToken = jwt.sign(
  { userId: "test-user", role: "user" },
  process.env.JWT_SECRET,
  { expiresIn: "1h" },
);
const adminToken = jwt.sign(
  { userId: "test-admin", role: "admin" },
  process.env.JWT_SECRET,
  { expiresIn: "1h" },
);
const validEvent = {
  eventCode: "EVT301",
  name: "Coldplay Concert",
  venue: "Pune",
  category: "concert",
  dateTime: new Date("2027-01-15T18:00:00Z"),
  ticketPrice: 2500,
  availableSeats: 500,
};

jest.setTimeout(30000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os },
  });
  await Event.init();
});

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await Event.deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("GET /api/events/search", () => {
  beforeEach(async () => {
    await Event.create([
      {
        eventCode: "EVT201",
        name: "Coldplay Concert",
        venue: "Pune",
        category: "concert",
        dateTime: new Date("2027-01-15T18:00:00Z"),
        ticketPrice: 2500,
        availableSeats: 500,
      },
      {
        eventCode: "EVT202",
        name: "Cricket Match",
        venue: "Mumbai",
        category: "sports",
        dateTime: new Date("2027-01-20T18:00:00Z"),
        ticketPrice: 1000,
        availableSeats: 200,
      },
      {
        eventCode: "EVT203",
        name: "Theatre Night",
        venue: "Pune",
        category: "theatre",
        dateTime: new Date("2027-01-25T18:00:00Z"),
        ticketPrice: 1800,
        availableSeats: 100,
      },
    ]);
  });

  test("should search events by name", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Coldplay")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].name)
      .toBe("Coldplay Concert");
  });

  test("should search events by venue", async () => {
    const response = await request(app)
      .get("/api/events/search?venue=Pune")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(2);
  });

  test("should search events by category", async () => {
    const response = await request(app)
      .get("/api/events/search?category=sports")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
  });

  test("should search events by price range", async () => {
    const response = await request(app)
      .get("/api/events/search?minPrice=1000&maxPrice=2000")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(2);
  });

  test("should search events by date range", async () => {
    const response = await request(app)
      .get(
        "/api/events/search?startDate=2027-01-16T00:00:00Z&endDate=2027-01-21T00:00:00Z"
      )
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].name)
      .toBe("Cricket Match");
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/events/search?venue=Pune");

    expect(response.statusCode).toBe(401);
  });
});

describe("PUT /api/events/:id", () => {
  let event;

  beforeEach(async () => {
    event = await Event.create(validEvent);
  });

  test("should allow admin to update an event", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Coldplay Concert",
        venue: "Mumbai",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data.event.name)
      .toBe("Updated Coldplay Concert");

    expect(response.body.data.event.venue)
      .toBe("Mumbai");
  });

  test("should reject normal users", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Updated Concert" });

    expect(response.statusCode).toBe(403);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .send({ name: "Updated Concert" });

    expect(response.statusCode).toBe(401);
  });

  test("should return 404 for a non-existing event", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .put(`/api/events/${missingId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Concert" });

    expect(response.statusCode).toBe(404);
  });

  test("should reject duplicate event codes", async () => {
    const anotherEvent = await Event.create({
      ...validEvent,
      eventCode: "EVT999",
    });

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: anotherEvent.eventCode });

    expect(response.statusCode).toBe(409);
  });
});

describe("DELETE /api/events/:id", () => {
  let event;

  beforeEach(async () => {
    event = await Event.create(validEvent);
  });

  test("should allow admin to delete an event", async () => {
    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedEvent = await Event.findById(event._id);

    expect(deletedEvent).toBeNull();
  });

  test("should reject normal users", async () => {
    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(403);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .delete(`/api/events/${event._id}`);

    expect(response.statusCode).toBe(401);
  });

  test("should return 404 for a non-existing event", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .delete(`/api/events/${missingId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(404);
  });
});

describe("POST /api/events/:id/seats", () => {
  let event;

  beforeEach(async () => {
    event = await Event.create(validEvent);
  });

  test("should allow admin to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.availableSeats).toBe(550);
  });

  test("should reject normal users", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(403);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/seats`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(401);
  });

  test("should reject zero or negative seats", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject decimal seat quantities", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 10.5 });

    expect(response.statusCode).toBe(400);
  });

  test("should return 404 for a non-existing event", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${missingId}/seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(404);
  });
});
