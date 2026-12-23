
const express = require("express");

const {
    getMyActivities,
    getProjectActivities
} = require("../controllers/activityLogController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getMyActivities);
router.get("/projects/:projectId", getProjectActivities);

module.exports = router;
