
const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async (email, resetUrl) => {
  console.log("MAILER FUNCTION CALLED");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  try {
    await transporter.verify();
    console.log("SMTP connection verified successfully");

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: "Reset your TeamFlow password",
      text: `Use this link to reset your password. It expires in one hour: ${resetUrl}`,
      html: `<p>Use this link to reset your TeamFlow password.</p><p><a href="${resetUrl}">Reset Password</a></p><p>This link expires in one hour.</p>`,
    });

    console.log("Password reset email submitted:", {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
    });

    if (info.rejected.length > 0 || info.accepted.length === 0) {
      throw new Error("Email was rejected by the SMTP server");
    }

    return info;
  } catch (error) {
    console.error("Password reset email failed:", error.message);
    throw error;
  }
};

module.exports = { sendPasswordResetEmail };
