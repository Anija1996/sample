const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  addTaskComment,
  getTaskComment,
  getAllTaskComments,
  updateTaskComment,
  deleteTaskComment,
} = require("../controllers/taskCommentController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Admin", "Project Manager", "Team Member"),
  addTaskComment
);

router.get("/", getAllTaskComments);
router.get("/:taskId", getTaskComment);

router.put("/:id", updateTaskComment);
router.delete("/:id", deleteTaskComment);

module.exports = router;
