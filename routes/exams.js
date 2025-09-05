const express = require("express");
const router = express.Router();
const {
  getExams,
  getExam,
  createExam,
  updateExam,
  deleteExam,
  registerStudentForExam,
  addExamResult,
  publishExamResults,
  getExamsByClass,
  getUpcomingExams,
  getExamStatistics,
} = require("../controllers/examController");
const { protect, authorize } = require("../middleware/auth");
const { validateExam, validateExamResult } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/exams
// @desc    Get all exams with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/", authorize("admin", "teacher"), getExams);

// @route   GET /api/exams/upcoming
// @desc    Get upcoming exams
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/upcoming", getUpcomingExams);

// @route   GET /api/exams/statistics
// @desc    Get exam statistics
// @access  Private (Admin)
router.get("/statistics", authorize("admin"), getExamStatistics);

// @route   GET /api/exams/class/:className/:section
// @desc    Get exams by class and section
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/class/:className/:section", getExamsByClass);

// @route   POST /api/exams
// @desc    Create new exam
// @access  Private (Admin)
router.post("/", authorize("admin"), validateExam, createExam);

// @route   GET /api/exams/:id
// @desc    Get single exam by ID
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/:id", getExam);

// @route   PUT /api/exams/:id
// @desc    Update exam
// @access  Private (Admin)
router.put("/:id", authorize("admin"), validateExam, updateExam);

// @route   DELETE /api/exams/:id
// @desc    Delete/Cancel exam
// @access  Private (Admin)
router.delete("/:id", authorize("admin"), deleteExam);

// @route   POST /api/exams/:id/register-student
// @desc    Register student for exam
// @access  Private (Admin, Student)
router.post("/:id/register-student", authorize("admin", "student"), registerStudentForExam);

// @route   POST /api/exams/:id/add-result
// @desc    Add exam result for student
// @access  Private (Admin, Teacher)
router.post("/:id/add-result", authorize("admin", "teacher"), validateExamResult, addExamResult);

// @route   PUT /api/exams/:id/publish-results
// @desc    Publish exam results
// @access  Private (Admin)
router.put("/:id/publish-results", authorize("admin"), publishExamResults);

module.exports = router;

