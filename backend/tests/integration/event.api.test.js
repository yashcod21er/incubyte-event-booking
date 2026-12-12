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

jest.setTimeout(30000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os },
  });
});

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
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
