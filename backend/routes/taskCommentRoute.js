
const express = require("express");

const {
    addComment,
    getTaskComments,
    updateComment,
    deleteComment
} = require("../controllers/taskCommentController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/:taskId/comments", addComment);
router.get("/:taskId/comments", getTaskComments);

router.put("/comments/:commentId", updateComment);
router.delete("/comments/:commentId", deleteComment);

module.exports = router;
