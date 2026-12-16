
const express = require("express");

const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

router.post("/", protect, authorizeRoles("Project Manager"), createTask);

router.get(
  "/",
  protect,
  authorizeRoles("Admin", "Project Manager", "Team Member"),
  getTasks,
);

router.get(
  "/:id",
  protect,
  authorizeRoles("Admin", "Project Manager", "Team Member"),
  getTaskById,
);

router.put(
  "/:id",
  protect,
  authorizeRoles("Project Manager", "Team Member"),
  updateTask,
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("Project Manager"),
  deleteTask,
);

module.exports = router;
