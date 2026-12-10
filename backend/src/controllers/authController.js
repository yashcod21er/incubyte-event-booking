const authService = require("../services/authService");

// REGISTER
const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);

    return res.status(201).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// LOGIN
const login = async (req, res, next) => {
  try {
    const { token, user } = await authService.loginUser(
      req.body
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        user,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
};