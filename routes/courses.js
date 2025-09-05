const express = require("express");
const router = express.Router();
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  assignInstructor,
  getCoursesByDepartment,
  getCourseStats,
} = require("../controllers/courseController");
const { protect, authorize } = require("../middleware/auth");
const { validateCourse } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/courses
// @desc    Get all courses with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/", authorize("admin", "teacher"), getCourses);

// @route   POST /api/courses
// @desc    Create new course
// @access  Private (Admin)
router.post("/", authorize("admin"), ...validateCourse, createCourse);

// @route   GET /api/courses/department/:department
// @desc    Get courses by department
// @access  Private (Admin, Teacher)
router.get("/department/:department", authorize("admin", "teacher"), getCoursesByDepartment);

// @route   GET /api/courses/statistics
// @desc    Get course statistics
// @access  Private (Admin)
router.get("/statistics", authorize("admin"), getCourseStats);

// @route   GET /api/courses/:id
// @desc    Get single course by ID
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/:id", getCourse);

// @route   PUT /api/courses/:id
// @desc    Update course
// @access  Private (Admin)
router.put("/:id", authorize("admin"), ...validateCourse, updateCourse);

// @route   DELETE /api/courses/:id
// @desc    Delete course
// @access  Private (Admin)
router.delete("/:id", authorize("admin"), deleteCourse);

// @route   POST /api/courses/:id/enroll-student
// @desc    Enroll student in course
// @access  Private (Admin)
router.post("/:id/enroll-student", authorize("admin"), enrollStudent);

// @route   PUT /api/courses/:id/assign-instructor
// @desc    Assign instructor to course
// @access  Private (Admin)
router.put("/:id/assign-instructor", authorize("admin"), assignInstructor);

module.exports = router;

