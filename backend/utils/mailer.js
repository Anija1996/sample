
const nodemailer = require("nodemailer");
const AppError = require("./AppError");

let transporter;

const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) {
    throw new AppError("Password reset email is not configured", 503);
  }

  if (
    Boolean(process.env.SMTP_USER) !== Boolean(process.env.SMTP_PASSWORD)
  ) {
    throw new AppError(
      "SMTP_USER and SMTP_PASSWORD must be configured together",
      503,
    );
  }

  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new AppError("SMTP_PORT must be a valid port number", 503);
    }

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === "true",
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASSWORD
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD,
            }
          : undefined,
    });
  }

  return transporter;
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  await getTransporter().sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Reset your password",
    text: `Use this link to reset your password. It expires in one hour: ${resetUrl}`,
    html: `<p>Use this link to reset your password. It expires in one hour:</p><p><a href="${resetUrl}">Reset password</a></p>`,
  });
};

module.exports = { sendPasswordResetEmail };
