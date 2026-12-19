
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  addTaskComment,
  getTaskComment,
  updateTaskComment,
  deleteTaskComment,
} = require("../controllers/taskCommentController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Project Manager", "Team Member"),
  addTaskComment
);

router.get("/:taskId", getTaskComment);

router.put("/:id", updateTaskComment);

router.delete("/:id", deleteTaskComment);

module.exports = router;
