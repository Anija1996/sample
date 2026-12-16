const express = require("express");

const router = express.Router();

const {
  addProjectMember,
  getProjectMembers,
  getProjectMemberById,
  updateProjectMember,
  removeProjectMember,
} = require("../controllers/projectMemberController");

router.post("/", addProjectMember);
router.get("/member/:id", getProjectMemberById);
router.get("/:projectId", getProjectMembers);
router.put("/:id", updateProjectMember);
router.delete("/:id", removeProjectMember);

module.exports = router;
