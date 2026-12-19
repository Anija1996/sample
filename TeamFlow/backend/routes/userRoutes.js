const express = require("express");
const userValidation = require("../validations/userValidation");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createUser,
  getUsers,
  getUserById,
  updateMyProfile,
  deleteUser,
} = require("../controllers/userController");

const router = express.Router();

router.use(protect);

router.put("/profile", updateMyProfile);

router.post(
  "/",
  authorizeRoles("Admin"),
  userValidation,
  createUser
);

// Admins can view all Project Managers and Team Members.
// Project Managers can view active Team Members for their own project workflows.
router.get(
  "/",
  authorizeRoles("Admin", "Project Manager"),
  getUsers
);

router.get(
  "/:id",
  authorizeRoles("Admin"),
  getUserById
);

router.delete(
  "/:id",
  authorizeRoles("Admin"),
  deleteUser
);

module.exports = router;
