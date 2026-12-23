
const express = require("express");

const {
    createUser,
    getAllUsers,
    getUserById,
    deactivateUser,
    activateUser
} = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("Admin"));

router.post("/", createUser);
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.patch("/:id/deactivate", deactivateUser);
router.patch("/:id/activate", activateUser);

module.exports = router;
