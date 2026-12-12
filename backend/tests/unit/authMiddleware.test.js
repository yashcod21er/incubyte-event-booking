const jwt = require("jsonwebtoken");
const authMiddleware = require("../../src/middleware/authMiddleware");

describe("authMiddleware", () => {
  const jwtSecret = "test-secret";
  let originalJwtSecret;

  const createResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  });

  beforeEach(() => {
    originalJwtSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = jwtSecret;
  });

  afterEach(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  it("attaches verified JWT claims to the request", () => {
    const claims = { userId: "user-1", role: "user" };
    const token = jwt.sign(claims, jwtSecret, { expiresIn: "1h" });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(req.user).toMatchObject(claims);
    expect(next).toHaveBeenCalledWith();
    expect(res.status).not.toHaveBeenCalled();
  });

  it.each([
    ["a missing authorization header", undefined],
    ["an unsupported authorization scheme", "Basic token"],
    ["an empty bearer token", "Bearer   "],
  ])("rejects %s with a 401 error", (_description, authorization) => {
    const req = { headers: { authorization } };
    const res = createResponse();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Authentication token is required",
        statusCode: 401,
      }),
    );
    expect(req.user).toBeUndefined();
  });

  it("rejects an invalid token with a 401 error", () => {
    const req = { headers: { authorization: "Bearer invalid-token" } };
    const res = createResponse();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Invalid or expired token",
        statusCode: 401,
      }),
    );
    expect(req.user).toBeUndefined();
  });

  it("rejects an expired token with a 401 error", () => {
    const token = jwt.sign(
      { userId: "user-1", role: "user" },
      jwtSecret,
      { expiresIn: -1 },
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Invalid or expired token",
        statusCode: 401,
      }),
    );
    expect(req.user).toBeUndefined();
  });

  it("forwards a configuration error when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;
    const req = { headers: { authorization: "Bearer some-token" } };
    const res = createResponse();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Authentication configuration error",
        statusCode: 500,
      }),
    );
    expect(req.user).toBeUndefined();
  });
});
