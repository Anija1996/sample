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

router.post(
  "/",
  authorizeRoles("Admin", "Project Manager"),
  createProject
);

router.get("/", getProjects);
router.get("/:id", getProjectById);

router.put(
  "/:id",
  authorizeRoles("Admin", "Project Manager"),
  updateProject
);

router.delete(
  "/:id",
  authorizeRoles("Admin", "Project Manager"),
  deleteProject
);

module.exports = router;
