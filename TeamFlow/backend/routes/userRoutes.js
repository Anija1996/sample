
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
  activateUser,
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
// Project Managers can view active Team Members.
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

// Admin can reactivate an inactive Project Manager or Team Member.
router.patch(
  "/:id/activate",
  authorizeRoles("Admin"),
  activateUser
);

module.exports = router;
