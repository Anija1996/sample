
const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

const authRoutes = require("./routes/authRoute");
const userRoutes = require("./routes/userRoute");
const projectRoutes = require("./routes/projectRoute");
const projectMemberRoutes = require("./routes/projectMemberRoute");
const taskRoutes = require("./routes/taskRoute");
const taskCommentRoutes = require("./routes/taskCommentRoute");
const activityLogRoutes = require("./routes/activityLogRoute");
const dashboardRoutes = require("./routes/dashboardRoute");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", limiter);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TeamFlow API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", projectMemberRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/tasks", taskCommentRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
