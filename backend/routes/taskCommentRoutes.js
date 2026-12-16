const express = require("express");

const router = express.Router();

const {
  addTaskComment,
  getTaskComment,
  getAllTaskComments,
  updateTaskComment,
  deleteTaskComment,
} = require("../controllers/taskCommentController");

router.post("/", addTaskComment);
router.get("/", getAllTaskComments);
router.get("/:taskId", getTaskComment);
router.put("/:id", updateTaskComment);
router.delete("/:id", deleteTaskComment);

module.exports = router;
