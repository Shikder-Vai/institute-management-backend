const express = require("express");
const router = express.Router();
const {
  getTimetables,
  getTimetable,
  createTimetable,
  updateTimetable,
  deleteTimetable,
  publishTimetable,
  getTimetableByClass,
  getTimetablesByTeacher,
  checkTimetableConflicts,
} = require("../controllers/timetableController");
const { protect, authorize } = require("../middleware/auth");
const { validateTimetable } = require("../middleware/validation");

// Apply authentication to all routes
// router.use(protect);

// @route   GET /api/timetables
// @desc    Get all timetables with pagination and filters
// @access  Private (Admin, Teacher)
// router.get("/", authorize("admin", "teacher"), getTimetables);

// @route   POST /api/timetables
// @desc    Create new timetable
// @access  Private (Admin)
// router.post("/", authorize("admin"), ...validateTimetable, createTimetable);

// @route   GET /api/timetables/class/:className/:section
// @desc    Get timetable by class and section
// @access  Private (Admin, Teacher, Student, Parent)
// router.get("/class/:className/:section", getTimetableByClass);

// @route   GET /api/timetables/teacher/:teacherId
// @desc    Get teacher timetable
// @access  Private (Admin, Teacher-self)
// router.get("/teacher/:teacherId", getTimetablesByTeacher);

// @route   POST /api/timetables/check-conflicts
// @desc    Check for timetable conflicts
// @access  Private (Admin)
// router.post("/check-conflicts", authorize("admin"), checkTimetableConflicts);

// @route   GET /api/timetables/:id
// @desc    Get single timetable by ID
// @access  Private (Admin, Teacher, Student, Parent)
// router.get("/:id", getTimetable);

// @route   PUT /api/timetables/:id
// @desc    Update timetable
// @access  Private (Admin)
// router.put("/:id", authorize("admin"), ...validateTimetable, updateTimetable);

// @route   DELETE /api/timetables/:id
// @desc    Delete timetable
// @access  Private (Admin)
// router.delete("/:id", authorize("admin"), deleteTimetable);

// @route   PUT /api/timetables/:id/publish
// @desc    Publish timetable
// @access  Private (Admin)
// router.put("/:id/publish", authorize("admin"), publishTimetable);

module.exports = router;

