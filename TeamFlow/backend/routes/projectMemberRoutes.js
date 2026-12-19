const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  addProjectMember,
  getProjectMembers,
  getProjectMemberById,
  updateProjectMember,
  removeProjectMember,
} = require("../controllers/projectMemberController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("Project Manager"),
  addProjectMember
);

router.get("/member/:id", getProjectMemberById);
router.get("/:projectId", getProjectMembers);

router.put(
  "/:id",
  authorizeRoles("Project Manager"),
  updateProjectMember
);

router.delete(
  "/:id",
  authorizeRoles("Project Manager"),
  removeProjectMember
);

module.exports = router;
