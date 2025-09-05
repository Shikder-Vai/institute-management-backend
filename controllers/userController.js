const User = require("../models/User");

// @desc    Get all users with pagination and search
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, role, status } = req.query;

    // Build filter object
    let filter = {};

    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
        { role: searchRegex },
      ];
    }

    if (role) filter.role = role;
    if (status) filter.isActive = status === "active";

    const users = await User.find(filter)
      .select("-password") // Exclude password from the result
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

// @desc    Search for users (for messaging)
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res
        .status(400)
        .json({ success: false, message: "Search query is required" });
    }

    const searchRegex = new RegExp(query, "i");
    const users = await User.find({
      $or: [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ],
    })
      .select("firstName lastName email role")
      .limit(10);

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error("Search users error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error while searching users" });
  }
};

// @desc    Update user details
// @route   PUT /api/users/:id
// @access  Private (Admin)
const updateUser = async (req, res) => {
  try {
    const { firstName, lastName, email, role, isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Prevent admin from changing their own role or deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      if (role && role !== "admin") {
        return res.status(400).json({
          success: false,
          message: "Admins cannot change their own role.",
        });
      }
      if (isActive === false || isActive === "false") {
        return res.status(400).json({
          success: false,
          message: "Admins cannot deactivate their own account.",
        });
      }
    }

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.role = role || user.role;
    if (isActive !== undefined) {
      user.isActive = isActive;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating user",
    });
  }
};

// @desc    Delete a user (soft delete)
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Admins cannot delete their own account.",
      });
    }

    user.isActive = false; // Soft delete
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "User deactivated successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error while deleting user" });
  }
};

// @desc    Create a new user
// @route   POST /api/users
// @access  Private (Admin)
const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, role, password } = req.body;

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      role,
      password: password || "password123", // Set a default password if not provided
    });

    // Don't send password back
    user.password = undefined;

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating user",
    });
  }
};

module.exports = {
  getUsers,
  searchUsers,
  updateUser,
  deleteUser,
  createUser,
};
