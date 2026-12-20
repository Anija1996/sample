
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const router = express.Router();

router.use(protect);

// Only Project Managers can create projects.
router.post(
  "/",
  authorizeRoles("Project Manager"),
  createProject
);

// Admin, Project Managers and Team Members can view permitted projects.
router.get("/", getProjects);
router.get("/:id", getProjectById);

// Only Project Managers can modify or deactivate projects.
router.put(
  "/:id",
  authorizeRoles("Project Manager"),
  updateProject
);

router.delete(
  "/:id",
  authorizeRoles("Project Manager"),
  deleteProject
);

module.exports = router;
