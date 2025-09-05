const express = require("express");
const router = express.Router();
const {
  getUsers,
  searchUsers,
  updateUser,
  deleteUser,
  createUser,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin)
router.get("/", protect, authorize("admin"), getUsers);

// @route   POST /api/users
// @desc    Create a new user
// @access  Private (Admin)
router.post("/", protect, authorize("admin"), createUser);

// @route   GET /api/users/search
// @desc    Search for users to message
// @access  Private
router.get("/search", protect, searchUsers);

// @route   PUT /api/users/:id
// @desc    Update a user
// @access  Private (Admin)
router.put("/:id", protect, authorize("admin"), updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete a user (soft delete)
// @access  Private (Admin)
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
