const Attendance = require('../models/Attendance');
const { validationResult } = require('express-validator');

// @desc    Get all attendance records
// @route   GET /api/attendance
// @access  Private (Admin, Teacher)
const getAttendanceRecords = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { 
      startDate, endDate, class: className, section, 
      academicYear, semester, status 
    } = req.query;
    
    // Build filter object
    let filter = {};
    
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (className) filter.class = className;
    if (section) filter.section = section;
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (status) filter.status = status;
    
    const attendanceRecords = await Attendance.find(filter)
      .populate('studentAttendance.student', 'studentId user')
      .populate('studentAttendance.student.user', 'firstName lastName')
      .populate('period.teacher', 'employeeId user')
      .populate('period.teacher.user', 'firstName lastName')
      .populate('teacherAttendance.teacher', 'employeeId user')
      .populate('teacherAttendance.teacher.user', 'firstName lastName')
      .sort({ date: -1, 'period.number': 1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Attendance.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: {
        attendanceRecords,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get attendance records error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance records'
    });
  }
};

// @desc    Get single attendance record
// @route   GET /api/attendance/:id
// @access  Private (Admin, Teacher)
const getAttendanceRecord = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('studentAttendance.student', 'studentId user rollNumber')
      .populate('studentAttendance.student.user', 'firstName lastName')
      .populate('studentAttendance.markedBy', 'firstName lastName')
      .populate('studentAttendance.modifiedBy', 'firstName lastName')
      .populate('period.teacher', 'employeeId user')
      .populate('period.teacher.user', 'firstName lastName')
      .populate('teacherAttendance.teacher', 'employeeId user')
      .populate('teacherAttendance.teacher.user', 'firstName lastName')
      .populate('teacherAttendance.substituteTeacher', 'employeeId user')
      .populate('teacherAttendance.substituteTeacher.user', 'firstName lastName');
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { attendance }
    });
  } catch (error) {
    console.error('Get attendance record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance record'
    });
  }
};

// @desc    Create new attendance record
// @route   POST /api/attendance
// @access  Private (Admin, Teacher)
const createAttendanceRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const attendanceData = {
      ...req.body,
      'teacherAttendance.markedBy': req.user._id
    };
    
    const attendance = await Attendance.create(attendanceData);
    
    res.status(201).json({
      success: true,
      message: 'Attendance record created successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('Create attendance record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating attendance record'
    });
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Private (Admin, Teacher)
const updateAttendanceRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    // Check if attendance is locked
    if (attendance.isLocked) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update locked attendance record'
      });
    }
    
    const updatedAttendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Attendance record updated successfully',
      data: { attendance: updatedAttendance }
    });
  } catch (error) {
    console.error('Update attendance record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating attendance record'
    });
  }
};

// @desc    Mark student attendance
// @route   POST /api/attendance/:id/mark-student
// @access  Private (Admin, Teacher)
const markStudentAttendance = async (req, res) => {
  try {
    const { studentId, status, remarks } = req.body;
    
    if (!studentId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Student ID and status are required'
      });
    }
    
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    if (attendance.isLocked) {
      return res.status(400).json({
        success: false,
        message: 'Cannot mark attendance for locked record'
      });
    }
    
    await attendance.markStudentAttendance(studentId, status, req.user._id, remarks);
    
    res.status(200).json({
      success: true,
      message: 'Student attendance marked successfully',
      data: { 
        studentAttendance: attendance.studentAttendance,
        statistics: attendance.statistics
      }
    });
  } catch (error) {
    console.error('Mark student attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking student attendance'
    });
  }
};

// @desc    Bulk mark attendance
// @route   POST /api/attendance/:id/bulk-mark
// @access  Private (Admin, Teacher)
const bulkMarkAttendance = async (req, res) => {
  try {
    const { attendanceData } = req.body;
    
    if (!attendanceData || !Array.isArray(attendanceData)) {
      return res.status(400).json({
        success: false,
        message: 'Attendance data array is required'
      });
    }
    
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    if (attendance.isLocked) {
      return res.status(400).json({
        success: false,
        message: 'Cannot mark attendance for locked record'
      });
    }
    
    await attendance.bulkMarkAttendance(attendanceData, req.user._id);
    
    res.status(200).json({
      success: true,
      message: 'Bulk attendance marked successfully',
      data: { 
        studentAttendance: attendance.studentAttendance,
        statistics: attendance.statistics
      }
    });
  } catch (error) {
    console.error('Bulk mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while bulk marking attendance'
    });
  }
};

// @desc    Submit attendance for approval
// @route   PUT /api/attendance/:id/submit
// @access  Private (Teacher)
const submitAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    if (attendance.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft attendance can be submitted'
      });
    }
    
    await attendance.submitForApproval(req.user._id);
    
    res.status(200).json({
      success: true,
      message: 'Attendance submitted for approval successfully'
    });
  } catch (error) {
    console.error('Submit attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting attendance'
    });
  }
};

// @desc    Approve attendance
// @route   PUT /api/attendance/:id/approve
// @access  Private (Admin)
const approveAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    if (attendance.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Only submitted attendance can be approved'
      });
    }
    
    await attendance.approveAttendance(req.user._id);
    
    res.status(200).json({
      success: true,
      message: 'Attendance approved successfully'
    });
  } catch (error) {
    console.error('Approve attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while approving attendance'
    });
  }
};

// @desc    Lock attendance
// @route   PUT /api/attendance/:id/lock
// @access  Private (Admin)
const lockAttendance = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    await attendance.lockAttendance(req.user._id, reason);
    
    res.status(200).json({
      success: true,
      message: 'Attendance locked successfully'
    });
  } catch (error) {
    console.error('Lock attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while locking attendance'
    });
  }
};

// @desc    Get student attendance summary
// @route   GET /api/attendance/student/:studentId/summary
// @access  Private (Admin, Teacher, Student-self, Parent)
const getStudentAttendanceSummary = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const summary = await Attendance.getStudentAttendanceSummary(
      studentId, 
      startDate, 
      endDate
    );
    
    res.status(200).json({
      success: true,
      data: { summary }
    });
  } catch (error) {
    console.error('Get student attendance summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student attendance summary'
    });
  }
};

// @desc    Get class attendance statistics
// @route   GET /api/attendance/class/:className/:section/stats
// @access  Private (Admin, Teacher)
const getClassAttendanceStats = async (req, res) => {
  try {
    const { className, section } = req.params;
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const stats = await Attendance.getClassAttendanceStats(
      className, 
      section, 
      startDate, 
      endDate
    );
    
    res.status(200).json({
      success: true,
      data: { stats: stats[0] || {} }
    });
  } catch (error) {
    console.error('Get class attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching class attendance statistics'
    });
  }
};

// @desc    Get attendance by date range
// @route   GET /api/attendance/range
// @access  Private (Admin, Teacher)
const getAttendanceByDateRange = async (req, res) => {
  try {
    const { startDate, endDate, class: className, section } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const filters = {};
    if (className) filters.class = className;
    if (section) filters.section = section;
    
    const attendanceRecords = await Attendance.findByDateRange(
      startDate, 
      endDate, 
      filters
    );
    
    res.status(200).json({
      success: true,
      data: { attendanceRecords }
    });
  } catch (error) {
    console.error('Get attendance by date range error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance by date range'
    });
  }
};

// @desc    Generate attendance alerts
// @route   POST /api/attendance/:id/generate-alerts
// @access  Private (Admin, Teacher)
const generateAttendanceAlerts = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }
    
    await attendance.generateAlerts();
    
    res.status(200).json({
      success: true,
      message: 'Attendance alerts generated successfully',
      data: { notifications: attendance.notifications }
    });
  } catch (error) {
    console.error('Generate attendance alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating attendance alerts'
    });
  }
};

const getTeacherAttendance = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'getTeacherAttendance placeholder function'
    });
  } catch (error) {
    console.error('Get teacher attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teacher attendance'
    });
  }
};

module.exports = {
  getAttendanceRecords,
  getAttendanceRecord,
  createAttendanceRecord,
  updateAttendanceRecord,
  markStudentAttendance,
  bulkMarkAttendance,
  submitAttendance,
  approveAttendance,
  lockAttendance,
  getStudentAttendanceSummary,
  getClassAttendanceStats,
  getAttendanceByDateRange,
  generateAttendanceAlerts,
  getTeacherAttendance
};

