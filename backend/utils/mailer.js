
const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async (email, resetUrl) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Reset your TeamFlow password",
        text: `Use this link to reset your password. It expires in 15 minutes: ${resetUrl}`,
        html: `<p>Use this link to reset your TeamFlow password.</p>
               <p><a href="${resetUrl}">Reset Password</a></p>
               <p>This link expires in 15 minutes.</p>`
    });
};

module.exports = {
    sendPasswordResetEmail
};
