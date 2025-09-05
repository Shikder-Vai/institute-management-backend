const express = require("express");
const router = express.Router();
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  assignClass,
  assignParent,
  getStudentsByClass,
  getStudentAttendance,
  getStudentGrades,
} = require("../controllers/studentController");
const { protect, authorize } = require("../middleware/auth");
const { validateStudent } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/students
// @desc    Get all students with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/", authorize("admin", "teacher"), getStudents);

// @route   POST /api/students
// @desc    Create new student
// @access  Private (Admin)
router.post("/", authorize("admin"), validateStudent, createStudent);

// @route   GET /api/students/class/:className/:section
// @desc    Get students by class and section
// @access  Private (Admin, Teacher)
router.get("/class/:className/:section", authorize("admin", "teacher"), getStudentsByClass);

// @route   GET /api/students/:id
// @desc    Get single student by ID
// @access  Private (Admin, Teacher, Student-self, Parent)
router.get("/:id", getStudent);

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private (Admin)
router.put("/:id", authorize("admin"), validateStudent, updateStudent);

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Private (Admin)
router.delete("/:id", authorize("admin"), deleteStudent);

// @route   PUT /api/students/:id/assign-class
// @desc    Assign student to a class and section
// @access  Private (Admin)
router.put("/assign-class/:id", authorize("admin"), assignClass);

// @route   PUT /api/students/:id/assign-parent
// @desc    Assign parent to a student
// @access  Private (Admin)
router.put("/assign-parent/:id", authorize("admin"), assignParent);

// @route   GET /api/students/:id/attendance
// @desc    Get student attendance records
// @access  Private (Admin, Teacher, Student-self, Parent)
router.get("/:id/attendance", getStudentAttendance);

// @route   GET /api/students/:id/grades
// @desc    Get student grades
// @access  Private (Admin, Teacher, Student-self, Parent)
router.get("/:id/grades", getStudentGrades);

module.exports = router;

