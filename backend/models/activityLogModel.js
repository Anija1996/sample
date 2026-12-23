
const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },
        taskId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            default: null
        },
        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        activityType: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        oldValue: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        newValue: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }
);

const ActivityLog = mongoose.model(
    "ActivityLog",
    activityLogSchema,
    "activityLogs"
);

module.exports = ActivityLog;
