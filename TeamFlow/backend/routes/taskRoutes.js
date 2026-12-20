
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  activateTask,
} = require("../controllers/taskController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Project Manager"),
  createTask
);

router.get("/", getTasks);
router.get("/:id", getTaskById);

router.patch(
  "/:id/status",
  authorizeRoles("Team Member"),
  updateTaskStatus
);

router.patch(
  "/:id/activate",
  authorizeRoles("Project Manager"),
  activateTask
);

router.put("/:id", updateTask);

router.delete(
  "/:id",
  authorizeRoles("Project Manager"),
  deleteTask
);

module.exports = router;
