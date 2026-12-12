const authorizeAdmin = require("../../src/middleware/authorizeAdmin");

describe("Admin Authorization Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  test("should allow admin users", () => {
    req.user = {
      userId: "admin123",
      role: "admin",
    };

    authorizeAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  test("should reject normal users", () => {
    req.user = {
      userId: "user123",
      role: "user",
    };

    authorizeAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject unauthenticated requests", () => {
    authorizeAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});