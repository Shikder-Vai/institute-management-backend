const express = require("express");
const router = express.Router();
const {
  getTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  assignSubject,
  getTeacherAttendance,
  getTeacherSchedule,
} = require("../controllers/teacherController");
const { protect, authorize } = require("../middleware/auth");
const { validateTeacher } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/teachers
// @desc    Get all teachers with pagination and filters
// @access  Private (Admin)
router.get("/", authorize("admin"), getTeachers);

// @route   POST /api/teachers
// @desc    Create new teacher
// @access  Private (Admin)
router.post("/", authorize("admin"), validateTeacher, createTeacher);

// @route   GET /api/teachers/:id
// @desc    Get single teacher by ID
// @access  Private (Admin, Teacher-self)
router.get("/:id", getTeacher);

// @route   PUT /api/teachers/:id
// @desc    Update teacher
// @access  Private (Admin)
router.put("/:id", authorize("admin"), ...validateTeacher, updateTeacher);

// @route   DELETE /api/teachers/:id
// @access  Private (Admin)
router.delete("/:id", authorize("admin"), deleteTeacher);

// @route   PUT /api/teachers/:id/assign-subject
// @desc    Assign subject to a teacher
// @access  Private (Admin)
router.put("/assign-subject/:id", authorize("admin"), assignSubject);

// @route   GET /api/teachers/:id/attendance
// @desc    Get teacher attendance records
// @access  Private (Admin, Teacher-self)
router.get("/:id/attendance", getTeacherAttendance);

// @route   GET /api/teachers/:id/schedule
// @desc    Get teacher schedule
// @access  Private (Admin, Teacher-self)
router.get("/:id/schedule", getTeacherSchedule);

module.exports = router;

