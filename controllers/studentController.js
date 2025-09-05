const Student = require("../models/Student");
const User = require("../models/User");
const { validationResult } = require("express-validator");

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin, Teacher)
const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, class: className, section, status } = req.query; // Keep this for existing logic

    // Build filter conditions
    const conditions = [];

    if (search) {
      const searchRegex = new RegExp(search, "i");
      const matchingUsers = await User.find({
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
        ],
      }).select("_id");
      const userIds = matchingUsers.map((user) => user._id);

      conditions.push({
        $or: [
          { user: { $in: userIds } },
          { studentId: searchRegex },
          { rollNumber: searchRegex },
        ],
      });
    }

    if (req.query.class && req.query.class !== "all") {
      conditions.push({ class: req.query.class });
    }
    if (section && section !== "all") conditions.push({ section: section });
    if (status && status !== "all") {
      // Only filter by status if it's explicitly provided and not 'all'
      conditions.push({ status: status });
    }

    // Combine all conditions with $and
    const filter = conditions.length > 0 ? { $and: conditions } : {};

    const students = await Student.find(filter)
      .populate("user", "firstName lastName email phone profileImage")
      .sort({ class: 1, section: 1, rollNumber: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Student.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching students",
    });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private (Admin, Teacher, Student-self, Parent)
const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("user", "firstName lastName email phone profileImage address")
      .populate("remarks.addedBy", "firstName lastName")
      .populate("disciplinaryRecords.reportedBy", "firstName lastName");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Check if user has permission to view this student
    if (
      req.user.role === "student" &&
      student.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own profile.",
      });
    }

    res.status(200).json({
      success: true,
      data: { student },
    });
  } catch (error) {
    console.error("Get student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching student",
    });
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private (Admin)
const createStudent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const {
      // User data
      firstName,
      lastName,
      email,
      password,
      phone,
      address,
      // Student data
      class: className,
      section,
      rollNumber,
      academicYear,
      dateOfBirth,
      gender,
      bloodGroup,
      nationality,
      religion,
      category,
      guardians,
      previousSchool,
      medicalInfo,
      transport,
    } = req.body;

    // Check if user with email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Check if student with same roll number exists in same class-section
    const existingStudent = await Student.findOne({
      rollNumber,
      class: className,
      section,
      academicYear,
      status: "active",
    });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message:
          "Student with this roll number already exists in the same class and section",
      });
    }

    // Create user first
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: "student",
      phone,
      address,
    });

    // Create student profile
    const student = await Student.create({
      user: user._id,
      class: className,
      section,
      rollNumber,
      academicYear,
      dateOfBirth,
      gender,
      bloodGroup,
      nationality,
      religion,
      category,
      guardians,
      previousSchool,
      medicalInfo,
      transport,
    });

    // Update user with student profile reference
    user.studentProfile = student._id;
    await user.save();

    // Populate user data for response
    await student.populate(
      "user",
      "firstName lastName email phone profileImage"
    );

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: { student },
    });
  } catch (error) {
    console.error("Create student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating student",
    });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin, Student-self for limited fields)
const updateStudent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Check permissions
    if (
      req.user.role === "student" &&
      student.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only update your own profile.",
      });
    }

    // Separate user fields from student fields
    const { user: userData, ...studentData } = req.body;

    // If user data is present, update the associated User model
    if (userData && Object.keys(userData).length > 0) {
      const user = await User.findById(student.user);
      if (user) {
        // You might want to add checks here, e.g., for email uniqueness if it's changed
        Object.assign(user, userData);
        await user.save({ validateBeforeSave: false }); // Or add validation
      }
    }

    // Define fields that students can update themselves
    const studentEditableFields = ["medicalInfo", "transport"];

    let updateFields = studentData;

    // If user is student, restrict to editable fields only
    if (req.user.role === "student") {
      updateFields = {};
      studentEditableFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          updateFields[field] = req.body[field];
        }
      });
    }

    // Check for roll number uniqueness if being updated
    if (
      updateFields.rollNumber &&
      updateFields.rollNumber !== student.rollNumber
    ) {
      const existingStudent = await Student.findOne({
        rollNumber: updateFields.rollNumber,
        class: updateFields.class || student.class,
        section: updateFields.section || student.section,
        academicYear: updateFields.academicYear || student.academicYear,
        status: "active",
        _id: { $ne: student._id },
      });

      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message:
            "Student with this roll number already exists in the same class and section",
        });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    ).populate("user", "firstName lastName email phone profileImage");

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: { student: updatedStudent },
    });
  } catch (error) {
    console.error("Update student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating student",
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin only)
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Soft delete - change status to inactive
    student.status = "inactive";
    await student.save();

    // Also deactivate the user account
    await User.findByIdAndUpdate(student.user, { isActive: false });

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Delete student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting student",
    });
  }
};

// @desc    Get students by class
// @route   GET /api/students/class/:className/:section
// @access  Private (Admin, Teacher)
const getStudentsByClass = async (req, res) => {
  try {
    const { className, section } = req.params;

    const students = await Student.findByClass(className, section);

    res.status(200).json({
      success: true,
      data: { students },
    });
  } catch (error) {
    console.error("Get students by class error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching students by class",
    });
  }
};

// @desc    Add remark to student
// @route   POST /api/students/:id/remarks
// @access  Private (Admin, Teacher)
const addRemark = async (req, res) => {
  try {
    const { remark, type } = req.body;

    if (!remark) {
      return res.status(400).json({
        success: false,
        message: "Remark is required",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await student.addRemark(remark, req.user._id, type);

    res.status(200).json({
      success: true,
      message: "Remark added successfully",
    });
  } catch (error) {
    console.error("Add remark error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding remark",
    });
  }
};

// @desc    Update attendance
// @route   POST /api/students/:id/attendance
// @access  Private (Admin, Teacher)
const updateAttendance = async (req, res) => {
  try {
    const { isPresent } = req.body;

    if (typeof isPresent !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPresent field is required and must be boolean",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await student.updateAttendance(isPresent);

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      data: {
        attendance: student.attendance,
      },
    });
  } catch (error) {
    console.error("Update attendance error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating attendance",
    });
  }
};

// @desc    Get student statistics
// @route   GET /api/students/stats
// @access  Private (Admin, Teacher)
const getStudentStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments({ status: "active" });
    const maleStudents = await Student.countDocuments({
      status: "active",
      gender: "male",
    });
    const femaleStudents = await Student.countDocuments({
      status: "active",
      gender: "female",
    });

    // Get class-wise distribution
    const classDistribution = await Student.aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$class", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Get attendance statistics
    const attendanceStats = await Student.aggregate([
      { $match: { status: "active" } },
      {
        $group: {
          _id: null,
          avgAttendance: { $avg: "$attendance.attendancePercentage" },
          totalDays: { $avg: "$attendance.totalDays" },
          presentDays: { $avg: "$attendance.presentDays" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        genderDistribution: {
          male: maleStudents,
          female: femaleStudents,
          other: totalStudents - maleStudents - femaleStudents,
        },
        classDistribution,
        attendanceStats: attendanceStats[0] || {
          avgAttendance: 0,
          totalDays: 0,
          presentDays: 0,
        },
      },
    });
  } catch (error) {
    console.error("Get student stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching student statistics",
    });
  }
};

// @desc    Assign student to a class and section
// @route   PUT /api/students/:id/assign-class
// @access  Private (Admin)
const assignClass = async (req, res) => {
  try {
    const { className, section } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    student.class = className;
    student.section = section;
    await student.save();

    res.status(200).json({
      success: true,
      data: { student },
      message: "Student assigned to class successfully",
    });
  } catch (error) {
    console.error("Assign class error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning class",
    });
  }
};

// @desc    Assign parent to a student
// @route   PUT /api/students/:id/assign-parent
// @access  Private (Admin)
const assignParent = async (req, res) => {
  try {
    const { parentId } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (!student.guardians) {
      student.guardians = [];
    }

    if (!student.guardians.includes(parentId)) {
      student.guardians.push(parentId);
    }

    await student.save();

    res.status(200).json({
      success: true,
      data: { student },
      message: "Parent assigned to student successfully",
    });
  } catch (error) {
    console.error("Assign parent error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning parent",
    });
  }
};

// @desc    Get student attendance records
// @route   GET /api/students/:id/attendance
// @access  Private (Admin, Teacher, Student-self, Parent)
const getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // This is a simplified aggregation. A more complex schema might require a different query.
    // We assume an `Attendance` model exists that stores daily records.
    // Since there isn't a dedicated Attendance model that fits this query,
    // we'll use the student's own attendance summary if it exists.
    // This part might need adjustment based on the final `Attendance` model structure.

    // Let's assume a more realistic query against a dedicated Attendance collection
    // For now, we'll use the mock data structure but populate it from the student model if possible.
    // The frontend expects: attendancePercentage, totalDays, presentDays, absentDays

    // This is a placeholder for a real query on an `Attendance` collection.
    // As the current `Attendance` model in the context is complex, we'll provide a summary.
    // A real implementation would aggregate from a collection of daily attendance records.

    // Let's use the student's embedded attendance summary for now.
    const studentWithAttendance = await Student.findById(studentId).select(
      "attendance"
    );

    if (!studentWithAttendance || !studentWithAttendance.attendance) {
      return res.status(200).json({
        success: true,
        data: {
          attendancePercentage: 0,
          totalDays: 0,
          presentDays: 0,
          absentDays: 0,
        },
      });
    }

    const { attendancePercentage, totalDays, presentDays } =
      studentWithAttendance.attendance;
    const absentDays = totalDays - presentDays;

    const attendanceData = {
      attendancePercentage: attendancePercentage || 0,
      totalDays: totalDays || 0,
      presentDays: presentDays || 0,
      absentDays: absentDays || 0,
    };

    res.status(200).json({
      success: true,
      data: attendanceData,
    });
  } catch (error) {
    console.error("Get student attendance error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching attendance",
    });
  }
};

// @desc    Get student grades
// @route   GET /api/students/:id/grades
// @access  Private (Admin, Teacher, Student-self, Parent)
const getStudentGrades = async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Find all exams that have results for this student
    const examsWithGrades = await Exam.find({ "results.student": studentId })
      .select("examName examType schedule results")
      .populate("results.student", "user")
      .populate("results.student.user", "firstName lastName");

    const grades = examsWithGrades.flatMap((exam) =>
      exam.results
        .filter((result) => result.student._id.toString() === studentId)
        .map((result) => ({
          examType: exam.examType,
          subject: exam.course?.courseName || "N/A", // Assuming exam is linked to a course
          examDate: exam.schedule.examDate,
          marksObtained: result.marksObtained,
          totalMarks: exam.schedule.maxMarks,
          grade: result.grade,
        }))
    );

    const gradesData = { grades };

    res.status(200).json({
      success: true,
      data: gradesData,
    });
  } catch (error) {
    console.error("Get student grades error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching grades",
    });
  }
};

module.exports = {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByClass,
  addRemark,
  updateAttendance,
  getStudentStats,
  assignClass,
  assignParent,
  getStudentAttendance,
  getStudentGrades,
};
