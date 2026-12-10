const request = require("supertest");
const mongoose = require("mongoose");
const os = require("node:os");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../src/app");
const bcrypt = require("bcryptjs");
const User = require("../../src/models/User");

process.env.JWT_SECRET = "test-secret";

let mongoServer;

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

describe("POST /api/auth/register", () => {
  test("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Yash Hogade",
        email: "yash@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(201);

    expect(response.body.success).toBe(true);

    expect(response.body.data.user).toMatchObject({
      name: "Yash Hogade",
      email: "yash@example.com",
      role: "user",
    });

    expect(response.body.data.user).not.toHaveProperty("password");
  });

  test("should reject an already registered email", async () => {
    const user = {
      name: "Yash Hogade",
      email: "yash@example.com",
      password: "Password123",
    };

    await request(app)
      .post("/api/auth/register")
      .send(user);

    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });
});

//
describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    const passwordHash = await bcrypt.hash(
      "Password123",
      10
    );

    await User.create({
      name: "Yash Hogade",
      email: "yash@example.com",
      passwordHash,
      role: "user",
    });
  });

  test("should login with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "yash@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(typeof response.body.data.token).toBe("string");

    expect(response.body.data.user.email).toBe(
      "yash@example.com"
    );

    expect(response.body.data.user).not.toHaveProperty(
      "passwordHash"
    );
  });

  test("should reject incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "yash@example.com",
        password: "WrongPassword",
      });

    expect(response.statusCode).toBe(401);
  });

  test("should reject unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(401);
  });

  test("should reject missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "yash@example.com",
      });

    expect(response.statusCode).toBe(400);
  });
});
