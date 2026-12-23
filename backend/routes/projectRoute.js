
const express = require("express");

const {
    createProject,
    getAllProjects,
    searchProjects,
    getProjectById,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("Project Manager"), createProject);
router.get("/", getAllProjects);
router.get("/search", searchProjects);
router.get("/:id", getProjectById);
router.put("/:id", authorizeRoles("Project Manager"), updateProject);
router.delete("/:id", authorizeRoles("Project Manager"), deleteProject);

module.exports = router;
