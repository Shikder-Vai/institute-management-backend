const Timetable = require("../models/Timetable");
const { validationResult } = require("express-validator");

// @desc    Get all timetables
// @route   GET /api/timetables
// @access  Private (Admin, Teacher)
const getTimetables = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, academicYear, semester, class: className, section, status } = req.query;

    // Build filter object
    let filter = {};

    if (search) {
      filter.$or = [
        { title: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    }

    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (className) filter.class = className;
    if (section) filter.section = section;
    if (status) filter.status = status;
    else filter.status = "active"; // Default to active timetables

    const timetables = await Timetable.find(filter)
      .populate("createdBy", "firstName lastName")
      .populate("approvedBy", "firstName lastName")
      .sort({ academicYear: -1, semester: -1, class: 1, section: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Timetable.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        timetables,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get timetables error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching timetables",
    });
  }
};

// @desc    Get single timetable
// @route   GET /api/timetables/:id
// @access  Private (Admin, Teacher, Student, Parent)
const getTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id)
      .populate("createdBy", "firstName lastName")
      .populate("approvedBy", "firstName lastName")
      .populate("publishedBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName")
      .populate("schedule.periods.teacher", "employeeId user")
      .populate("schedule.periods.teacher.user", "firstName lastName")
      .populate("schedule.periods.course", "courseCode courseName");

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { timetable },
    });
  } catch (error) {
    console.error("Get timetable error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching timetable",
    });
  }
};

// @desc    Create new timetable
// @route   POST /api/timetables
// @access  Private (Admin)
const createTimetable = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const timetableData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const timetable = await Timetable.create(timetableData);

    res.status(201).json({
      success: true,
      message: "Timetable created successfully",
      data: { timetable },
    });
  } catch (error) {
    console.error("Create timetable error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating timetable",
    });
  }
};

// @desc    Update timetable
// @route   PUT /api/timetables/:id
// @access  Private (Admin)
const updateTimetable = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    // Update version if significant changes
    const significantFields = ["schedule", "timeSlots"];
    const hasSignificantChanges = significantFields.some((field) => req.body[field]);

    if (hasSignificantChanges) {
      req.body.version = timetable.version + 1;
    }

    req.body.lastModifiedBy = req.user._id;

    const updatedTimetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Timetable updated successfully",
      data: { timetable: updatedTimetable },
    });
  } catch (error) {
    console.error("Update timetable error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating timetable",
    });
  }
};

// @desc    Delete timetable
// @route   DELETE /api/timetables/:id
// @access  Private (Admin only)
const deleteTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    // Soft delete - change status to archived
    timetable.status = "archived";
    timetable.lastModifiedBy = req.user._id;
    await timetable.save();

    res.status(200).json({
      success: true,
      message: "Timetable archived successfully",
    });
  } catch (error) {
    console.error("Delete timetable error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting timetable",
    });
  }
};

// @desc    Get timetables by class
// @route   GET /api/timetables/class/:className/:section
// @access  Private (Admin, Teacher, Student, Parent)
const getTimetablesByClass = async (req, res) => {
  try {
    const { className, section } = req.params;

    const timetables = await Timetable.findByClass(className, section);

    res.status(200).json({
      success: true,
      data: { timetables },
    });
  } catch (error) {
    console.error("Get timetables by class error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching timetables by class",
    });
  }
};

// @desc    Get timetables by teacher
// @route   GET /api/timetables/teacher/:teacherId
// @access  Private (Admin, Teacher)
const getTimetablesByTeacher = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'getTimetablesByTeacher placeholder function'
    });
  } catch (error) {
    console.error('Get timetables by teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching timetables by teacher'
    });
  }
};

// @desc    Check for timetable conflicts
// @route   POST /api/timetables/:id/check-conflicts
// @access  Private (Admin)
const checkTimetableConflicts = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    await timetable.checkConflicts();

    res.status(200).json({
      success: true,
      message: "Timetable conflicts checked successfully",
      data: { conflicts: timetable.conflicts },
    });
  } catch (error) {
    console.error("Check timetable conflicts error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while checking timetable conflicts",
    });
  }
};

// @desc    Add special event to timetable
// @route   POST /api/timetables/:id/special-event
// @access  Private (Admin)
const addSpecialEvent = async (req, res) => {
  try {
    const { date, title, description, type, affectedPeriods, alternativeArrangement } = req.body;

    if (!date || !title || !type) {
      return res.status(400).json({
        success: false,
        message: "Date, title, and type are required for a special event",
      });
    }

    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    await timetable.addSpecialEvent({
      date,
      title,
      description,
      type,
      affectedPeriods,
      alternativeArrangement,
    });

    res.status(200).json({
      success: true,
      message: "Special event added successfully",
      data: { specialEvents: timetable.specialEvents },
    });
  } catch (error) {
    console.error("Add special event error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding special event",
    });
  }
};

// @desc    Substitute teacher in timetable
// @route   POST /api/timetables/:id/substitute-teacher
// @access  Private (Admin)
const substituteTeacher = async (req, res) => {
  try {
    const { day, slotNumber, newTeacherId, reason } = req.body;

    if (!day || !slotNumber || !newTeacherId) {
      return res.status(400).json({
        success: false,
        message: "Day, slot number, and new teacher ID are required for substitution",
      });
    }

    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    await timetable.substituteTeacher(day, slotNumber, newTeacherId, reason);

    res.status(200).json({
      success: true,
      message: "Teacher substituted successfully",
      data: { timetable },
    });
  } catch (error) {
    console.error("Substitute teacher error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while substituting teacher",
    });
  }
};

// @desc    Publish timetable
// @route   PUT /api/timetables/:id/publish
// @access  Private (Admin)
const publishTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    await timetable.publish(req.user._id);

    res.status(200).json({
      success: true,
      message: "Timetable published successfully",
      data: { timetable },
    });
  } catch (error) {
    console.error("Publish timetable error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while publishing timetable",
    });
  }
};

module.exports = {
  getTimetables,
  getTimetable,
  createTimetable,
  updateTimetable,
  deleteTimetable,
  getTimetablesByClass,
  getTimetablesByTeacher,
  checkTimetableConflicts,
  addSpecialEvent,
  substituteTeacher,
  publishTimetable,
};

