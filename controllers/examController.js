const Exam = require("../models/Exam");
const { validationResult } = require("express-validator");

// @desc    Get all exams
// @route   GET /api/exams
// @access  Private (Admin, Teacher)
const getExams = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, academicYear, semester, examType, status } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { examName: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    }

    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (examType) filter.examType = examType;
    if (status) filter.status = status;

    const exams = await Exam.find(filter)
      .populate("course", "courseName courseCode")
      .populate("createdBy", "firstName lastName")
      .sort({ "schedule.examDate": -1 })
      .skip(skip)
      .limit(limit);

    const total = await Exam.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        exams,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get exams error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching exams",
    });
  }
};

// @desc    Get single exam
// @route   GET /api/exams/:id
// @access  Private (Admin, Teacher, Student, Parent)
const getExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate("course", "courseName courseCode")
      .populate("createdBy", "firstName lastName")
      .populate("approvedBy", "firstName lastName")
      .populate("publishedBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName")
      .populate("supervision.chiefInvigilator", "employeeId user")
      .populate("supervision.invigilators.teacher", "employeeId user")
      .populate("registeredStudents.student", "studentId user")
      .populate("registeredStudents.student.user", "firstName lastName")
      .populate("results.student", "studentId user")
      .populate("results.student.user", "firstName lastName")
      .populate("results.evaluatedBy", "employeeId user");

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { exam },
    });
  } catch (error) {
    console.error("Get exam error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching exam",
    });
  }
};

// @desc    Create new exam
// @route   POST /api/exams
// @access  Private (Admin)
const createExam = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const examData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const exam = await Exam.create(examData);

    res.status(201).json({
      success: true,
      message: "Exam created successfully",
      data: { exam },
    });
  } catch (error) {
    console.error("Create exam error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating exam",
    });
  }
};

// @desc    Update exam
// @route   PUT /api/exams/:id
// @access  Private (Admin)
const updateExam = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    req.body.lastModifiedBy = req.user._id;

    const updatedExam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Exam updated successfully",
      data: { exam: updatedExam },
    });
  } catch (error) {
    console.error("Update exam error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating exam",
    });
  }
};

// @desc    Delete exam
// @route   DELETE /api/exams/:id
// @access  Private (Admin only)
const deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    // Soft delete - change status to cancelled
    exam.status = "cancelled";
    exam.lastModifiedBy = req.user._id;
    await exam.save();

    res.status(200).json({
      success: true,
      message: "Exam cancelled successfully",
    });
  } catch (error) {
    console.error("Delete exam error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while cancelling exam",
    });
  }
};

// @desc    Register student for exam
// @route   POST /api/exams/:id/register-student
// @access  Private (Admin, Student)
const registerStudentForExam = async (req, res) => {
  try {
    const { studentId, seatNumber, rollNumber } = req.body;

    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    await exam.registerStudent(studentId, seatNumber, rollNumber);

    res.status(200).json({
      success: true,
      message: "Student registered for exam successfully",
      data: { registeredStudents: exam.registeredStudents },
    });
  } catch (error) {
    console.error("Register student for exam error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error while registering student for exam",
    });
  }
};

// @desc    Add exam result
// @route   POST /api/exams/:id/add-result
// @access  Private (Admin, Teacher)
const addExamResult = async (req, res) => {
  try {
    const { studentId, marksObtained, sectionWiseMarks } = req.body;

    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    await exam.addResult(studentId, marksObtained, sectionWiseMarks, req.user._id);

    res.status(200).json({
      success: true,
      message: "Exam result added successfully",
      data: { results: exam.results, statistics: exam.statistics },
    });
  } catch (error) {
    console.error("Add exam result error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error while adding exam result",
    });
  }
};

// @desc    Publish exam results
// @route   PUT /api/exams/:id/publish-results
// @access  Private (Admin)
const publishExamResults = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    await exam.publishResults(req.user._id);

    res.status(200).json({
      success: true,
      message: "Exam results published successfully",
      data: { exam },
    });
  } catch (error) {
    console.error("Publish exam results error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while publishing exam results",
    });
  }
};

// @desc    Get exams by class
// @route   GET /api/exams/class/:className/:section
// @access  Private (Admin, Teacher, Student, Parent)
const getExamsByClass = async (req, res) => {
  try {
    const { className, section } = req.params;

    const exams = await Exam.findByClass(className, section);

    res.status(200).json({
      success: true,
      data: { exams },
    });
  } catch (error) {
    console.error("Get exams by class error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching exams by class",
    });
  }
};

// @desc    Get upcoming exams
// @route   GET /api/exams/upcoming
// @access  Private (Admin, Teacher, Student, Parent)
const getUpcomingExams = async (req, res) => {
  try {
    const { days } = req.query;

    const exams = await Exam.findUpcoming(days);

    res.status(200).json({
      success: true,
      data: { exams },
    });
  } catch (error) {
    console.error("Get upcoming exams error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching upcoming exams",
    });
  }
};

// @desc    Get exam statistics
// @route   GET /api/exams/statistics
// @access  Private (Admin)
const getExamStatistics = async (req, res) => {
  try {
    const { academicYear, semester } = req.query;

    const stats = await Exam.getExamStatistics(academicYear, semester);

    res.status(200).json({
      success: true,
      data: { stats: stats[0] || {} },
    });
  } catch (error) {
    console.error("Get exam statistics error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching exam statistics",
    });
  }
};

module.exports = {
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
};

