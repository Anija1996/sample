const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const studentsRoute = require("./routes/stundentsRoute");
const courseRoute = require("./routes/courseRoute");
const reportsRoute = require("./routes/reportsRoute");
const protect = require("./middleware/authMiddleware");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const app = express();

app.use(
  express.json({
    verify: (req, res, buffer) => {
      if (req.originalUrl.startsWith("/api/payments/webhook")) {
        req.rawBody = Buffer.from(buffer);
      }
    },
  }),
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-type", "Authorization", "Idempotency-Key"],
  }),
);

const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  skip: (req) => req.path === "/payments/webhook",
  message: {
    success: false,
    message: "Too many requests, please try again",
  },
});

app.use("/api", apiRateLimit);

app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/enrollments", require("./routes/enrollmentRoute"));
app.use("/api/payments", require("./routes/paymentRoute"));
app.use("/api/students", studentsRoute);
app.use("/api/courses", courseRoute);
app.use("/api/reports", reportsRoute);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: `${process.env.APP_NAME || "Student Mongo DB API"} is running`,
  });
});

app.use("/students", studentsRoute);
app.use("/courses", courseRoute);
app.use("/reports", reportsRoute);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
