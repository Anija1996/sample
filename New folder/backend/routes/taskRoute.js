
const express = require("express");

const {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const { searchTasks } = require("../controllers/taskSearchController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("Project Manager"), createTask);
router.get("/", getAllTasks);
router.get("/search", searchTasks);
router.get("/:id", getTaskById);
router.put("/:id", authorizeRoles("Project Manager", "Team Member"), updateTask);
router.delete("/:id", authorizeRoles("Project Manager"), deleteTask);

module.exports = router;
