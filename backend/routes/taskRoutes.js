const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Admin", "Project Manager"),
  createTask
);

router.get("/", getTasks);
router.get("/:id", getTaskById);

router.put("/:id", updateTask);
router.delete(
  "/:id",
  authorizeRoles("Admin", "Project Manager"),
  deleteTask
);

module.exports = router;
