const { OAuth2Client } = require("google-auth-library");
const AppError = require("./AppError");

const client = new OAuth2Client();

const verifyGoogleIdToken = async (idToken) => {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) {
    throw new AppError("Google sign-in is not configured", 503);
  }

  let ticket;
  try {
    ticket = await client.verifyIdToken({ idToken, audience });
  } catch {
    throw new AppError("Google ID token is invalid or expired", 401);
  }
  const payload = ticket.getPayload();
  if (
    typeof payload?.sub !== "string" ||
    typeof payload.email !== "string" ||
    payload.email_verified !== true
  ) {
    throw new AppError("Google account email is not verified", 401);
  }

  return payload;
};

module.exports = verifyGoogleIdToken;
