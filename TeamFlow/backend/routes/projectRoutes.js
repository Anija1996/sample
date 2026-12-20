const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  activateProject,
} = require("../controllers/projectController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Project Manager"),
  createProject
);

router.get("/", getProjects);
router.get("/:id", getProjectById);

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

router.patch(
  "/:id/activate",
  authorizeRoles("Project Manager"),
  activateProject
);

module.exports = router;