const jwt = require("jsonwebtoken");
const AppError = require("./AppError");

const createAuthToken = (user) => {
  if (
    !process.env.JWT_SECRET ||
    !process.env.JWT_ISSUER ||
    !process.env.JWT_AUDIENCE
  ) {
    throw new AppError("JWT authentication is not configured", 503);
  }

  return jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1hr",
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
    },
  );
};

module.exports = createAuthToken;
