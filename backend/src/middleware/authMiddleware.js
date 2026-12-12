const jwt = require("jsonwebtoken");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const authMiddleware = (req, res, next) => {
  const authorization = req.headers?.authorization;
  const bearerMatch =
    typeof authorization === "string" && authorization.match(/^Bearer\s+(.+)$/i);

  if (!bearerMatch || !bearerMatch[1].trim()) {
    return next(createError("Authentication token is required", 401));
  }

  if (!process.env.JWT_SECRET) {
    return next(createError("Authentication configuration error", 500));
  }

  try {
    const decoded = jwt.verify(
  bearerMatch[1].trim(),
  process.env.JWT_SECRET,
  {
    algorithms: ["HS256"],
  }
);

if (
  !decoded.userId ||
  !["user", "admin"].includes(decoded.role)
) {
  return next(
    createError("Invalid token payload", 401)
  );
}

req.user = {
  userId: decoded.userId,
  role: decoded.role,
};

return next();

  } catch (error) {
    return next(createError("Invalid or expired token", 401));
  }
};

module.exports = authMiddleware;
