const express = require("express");
const router = express.Router();
const {
  getAttendanceRecords,
  getAttendanceRecord,
  createAttendanceRecord,
  updateAttendanceRecord,
  deleteAttendanceRecord,
  markStudentAttendance,
  getStudentAttendance,
  getTeacherAttendance,
  getAttendanceStatistics,
  generateAttendanceReport,
} = require("../controllers/attendanceController");
const { protect, authorize } = require("../middleware/auth");
const { validateAttendance } = require("../middleware/validation");

// Apply authentication to all routes
// router.use(protect);

// @route   GET /api/attendance
// @desc    Get all attendance records with pagination and filters
// @access  Private (Admin, Teacher)
// router.get("/", authorize("admin", "teacher"), getAttendanceRecords);

// @route   POST /api/attendance
// @desc    Create new attendance record
// @access  Private (Admin, Teacher)
// router.post("/", authorize("admin", "teacher"), ...validateAttendance, createAttendanceRecord);

// @route   GET /api/attendance/student/:studentId
// @desc    Get attendance for specific student
// @access  Private (Admin, Teacher, Student-self, Parent)
// router.get("/student/:studentId", getStudentAttendance);

// @route   GET /api/attendance/teacher/:teacherId
// @desc    Get attendance for specific teacher
// @access  Private (Admin, Teacher-self)
// router.get("/teacher/:teacherId", getTeacherAttendance);

// @route   GET /api/attendance/statistics
// @desc    Get attendance statistics
// @access  Private (Admin)
// router.get("/statistics", authorize("admin"), getAttendanceStatistics);

// @route   GET /api/attendance/report
// @desc    Generate attendance report
// @access  Private (Admin, Teacher)
// router.get("/report", authorize("admin", "teacher"), generateAttendanceReport);

// @route   GET /api/attendance/:id
// @desc    Get single attendance record by ID
// @access  Private (Admin, Teacher)
// router.get("/:id", authorize("admin", "teacher"), getAttendanceRecord);

// @route   PUT /api/attendance/:id
// @desc    Update attendance record
// @access  Private (Admin, Teacher)
// router.put("/:id", authorize("admin", "teacher"), ...validateAttendance, updateAttendanceRecord);

// @route   DELETE /api/attendance/:id
// @desc    Delete attendance record
// @access  Private (Admin)
// router.delete("/:id", authorize("admin"), deleteAttendanceRecord);

// @route   POST /api/attendance/:id/mark
// @desc    Mark attendance for students
// @access  Private (Admin, Teacher)
// router.post("/:id/mark", authorize("admin", "teacher"), markStudentAttendance);

module.exports = router;

