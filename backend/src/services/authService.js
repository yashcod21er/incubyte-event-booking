const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Reusable error creator
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Return safe user details
const getPublicUser = (user) => {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

// USER REGISTRATION
const registerUser = async ({ name, email, password } = {}) => {
  // 1. Validate required fields
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    throw createError("All fields are required", 400);
  }

  // 2. Validate email
  const normalizedEmail = email.trim().toLowerCase();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw createError("Invalid email address", 400);
  }

  // 3. Validate password
  if (password.length < 8) {
    throw createError(
      "Password must be at least 8 characters",
      400
    );
  }

  // 4. Check existing user
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw createError("Email already registered", 409);
  }

  // 5. Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    // 6. Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "user",
    });

    // 7. Return safe user details
    return getPublicUser(user);

  } catch (error) {
    // Handle duplicate email during simultaneous requests
    if (error.code === 11000) {
      throw createError("Email already registered", 409);
    }

    throw error;
  }
};

// USER LOGIN
const loginUser = async ({ email, password } = {}) => {
  // 1. Validate input
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw createError("Email and password are required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  // 2. Find user and explicitly include passwordHash
  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+passwordHash");

  // 3. Check whether user exists
  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  // 4. Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw createError("Invalid email or password", 401);
  }

  // 5. Check JWT secret
  if (!process.env.JWT_SECRET) {
    throw createError("Authentication configuration error", 500);
  }

  // 6. Generate JWT token
  const token = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );

  // 7. Return token and safe user details
  return {
    token,
    user: getPublicUser(user),
  };
};

module.exports = {
  registerUser,
  loginUser,
};