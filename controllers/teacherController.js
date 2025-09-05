const Teacher = require('../models/Teacher');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin, Teacher)
const getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { search, department, designation, status } = req.query;
    
    // Build filter object
    let filter = {};
    
    if (search) {
      filter.$or = [
        { employeeId: new RegExp(search, 'i') },
        { department: new RegExp(search, 'i') },
        { designation: new RegExp(search, 'i') },
        { subjects: new RegExp(search, 'i') }
      ];
    }
    
    if (department) filter.department = department;
    if (designation) filter.designation = designation;
    if (status) filter.status = status;
    else filter.status = 'active'; // Default to active teachers
    
    const teachers = await Teacher.find(filter)
      .populate('user', 'firstName lastName email phone profileImage')
      .sort({ department: 1, designation: 1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Teacher.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: {
        teachers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teachers'
    });
  }
};

// @desc    Get single teacher
// @route   GET /api/teachers/:id
// @access  Private (Admin, Teacher-self)
const getTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('user', 'firstName lastName email phone profileImage address')
      .populate('remarks.addedBy', 'firstName lastName')
      .populate('performanceReviews.reviewedBy', 'firstName lastName');
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    // Check if user has permission to view this teacher
    if (req.user.role === 'teacher' && teacher.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own profile.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { teacher }
    });
  } catch (error) {
    console.error('Get teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teacher'
    });
  }
};

// @desc    Create new teacher
// @route   POST /api/teachers
// @access  Private (Admin)
const createTeacher = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const {
      // User data
      firstName, lastName, email, password, phone, address,
      // Teacher data
      designation, department, employmentType, dateOfBirth, gender,
      maritalStatus, bloodGroup, nationality, religion, category,
      alternatePhone, emergencyContact, qualifications, subjects,
      specializations, teachingExperience, salary, bankDetails
    } = req.body;
    
    // Check if user with email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Create user first
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: 'teacher',
      phone,
      address
    });
    
    // Create teacher profile
    const teacher = await Teacher.create({
      user: user._id,
      designation,
      department,
      employmentType,
      dateOfBirth,
      gender,
      maritalStatus,
      bloodGroup,
      nationality,
      religion,
      category,
      alternatePhone,
      emergencyContact,
      qualifications,
      subjects,
      specializations,
      teachingExperience,
      salary,
      bankDetails
    });
    
    // Update user with teacher profile reference
    user.teacherProfile = teacher._id;
    await user.save();
    
    // Populate user data for response
    await teacher.populate('user', 'firstName lastName email phone profileImage');
    
    res.status(201).json({
      success: true,
      message: 'Teacher created successfully',
      data: { teacher }
    });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating teacher'
    });
  }
};

// @desc    Update teacher
// @route   PUT /api/teachers/:id
// @access  Private (Admin, Teacher-self for limited fields)
const updateTeacher = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    // Check permissions
    if (req.user.role === 'teacher' && teacher.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own profile.'
      });
    }
    
    // Define fields that teachers can update themselves
    const teacherEditableFields = [
      'alternatePhone', 'emergencyContact', 'qualifications', 
      'specializations', 'bankDetails'
    ];
    
    let updateFields = req.body;
    
    // If user is teacher, restrict to editable fields only
    if (req.user.role === 'teacher') {
      updateFields = {};
      teacherEditableFields.forEach(field => {
        if (req.body[field] !== undefined) {
          updateFields[field] = req.body[field];
        }
      });
    }
    
    const updatedTeacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true
      }
    ).populate('user', 'firstName lastName email phone profileImage');
    
    res.status(200).json({
      success: true,
      message: 'Teacher updated successfully',
      data: { teacher: updatedTeacher }
    });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating teacher'
    });
  }
};

// @desc    Delete teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin only)
const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    // Soft delete - change status to inactive
    teacher.status = 'inactive';
    await teacher.save();
    
    // Also deactivate the user account
    await User.findByIdAndUpdate(teacher.user, { isActive: false });
    
    res.status(200).json({
      success: true,
      message: 'Teacher deleted successfully'
    });
  } catch (error) {
    console.error('Delete teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting teacher'
    });
  }
};

// @desc    Get teachers by department
// @route   GET /api/teachers/department/:department
// @access  Private (Admin, Teacher)
const getTeachersByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    
    const teachers = await Teacher.findByDepartment(department);
    
    res.status(200).json({
      success: true,
      data: { teachers }
    });
  } catch (error) {
    console.error('Get teachers by department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teachers by department'
    });
  }
};

// @desc    Get teachers by subject
// @route   GET /api/teachers/subject/:subject
// @access  Private (Admin, Teacher)
const getTeachersBySubject = async (req, res) => {
  try {
    const { subject } = req.params;
    
    const teachers = await Teacher.findBySubject(subject);
    
    res.status(200).json({
      success: true,
      data: { teachers }
    });
  } catch (error) {
    console.error('Get teachers by subject error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teachers by subject'
    });
  }
};

// @desc    Assign class to teacher
// @route   POST /api/teachers/:id/assign-class
// @access  Private (Admin)
const assignClass = async (req, res) => {
  try {
    const { className, section, subject, isClassTeacher } = req.body;
    
    if (!className || !section || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Class name, section, and subject are required'
      });
    }
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    await teacher.assignClass(className, section, subject, isClassTeacher);
    
    res.status(200).json({
      success: true,
      message: 'Class assigned successfully',
      data: { classes: teacher.classes }
    });
  } catch (error) {
    console.error('Assign class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning class'
    });
  }
};

// @desc    Add remark to teacher
// @route   POST /api/teachers/:id/remarks
// @access  Private (Admin)
const addRemark = async (req, res) => {
  try {
    const { remark, type } = req.body;
    
    if (!remark) {
      return res.status(400).json({
        success: false,
        message: 'Remark is required'
      });
    }
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    await teacher.addRemark(remark, req.user._id, type);
    
    res.status(200).json({
      success: true,
      message: 'Remark added successfully'
    });
  } catch (error) {
    console.error('Add remark error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding remark'
    });
  }
};

// @desc    Update attendance
// @route   POST /api/teachers/:id/attendance
// @access  Private (Admin)
const updateAttendance = async (req, res) => {
  try {
    const { isPresent } = req.body;
    
    if (typeof isPresent !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isPresent field is required and must be boolean'
      });
    }
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    await teacher.updateAttendance(isPresent);
    
    res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      data: {
        attendance: teacher.attendance
      }
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating attendance'
    });
  }
};

// @desc    Add performance review
// @route   POST /api/teachers/:id/performance-review
// @access  Private (Admin)
const addPerformanceReview = async (req, res) => {
  try {
    const {
      reviewPeriod, rating, strengths, areasOfImprovement, goals, comments
    } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating is required and must be between 1 and 5'
      });
    }
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    teacher.performanceReviews.push({
      reviewDate: new Date(),
      reviewPeriod,
      rating,
      strengths,
      areasOfImprovement,
      goals,
      reviewedBy: req.user._id,
      comments
    });
    
    await teacher.save();
    
    res.status(200).json({
      success: true,
      message: 'Performance review added successfully'
    });
  } catch (error) {
    console.error('Add performance review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding performance review'
    });
  }
};

// @desc    Get teacher statistics
// @route   GET /api/teachers/stats
// @access  Private (Admin)
const getTeacherStats = async (req, res) => {
  try {
    const totalTeachers = await Teacher.countDocuments({ status: 'active' });
    const maleTeachers = await Teacher.countDocuments({ status: 'active', gender: 'male' });
    const femaleTeachers = await Teacher.countDocuments({ status: 'active', gender: 'female' });
    
    // Get department-wise distribution
    const departmentDistribution = await Teacher.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    // Get designation-wise distribution
    const designationDistribution = await Teacher.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$designation', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    // Get attendance statistics
    const attendanceStats = await Teacher.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          avgAttendance: { $avg: '$attendance.attendancePercentage' },
          totalWorkingDays: { $avg: '$attendance.totalWorkingDays' },
          presentDays: { $avg: '$attendance.presentDays' }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalTeachers,
        genderDistribution: {
          male: maleTeachers,
          female: femaleTeachers,
          other: totalTeachers - maleTeachers - femaleTeachers
        },
        departmentDistribution,
        designationDistribution,
        attendanceStats: attendanceStats[0] || {
          avgAttendance: 0,
          totalWorkingDays: 0,
          presentDays: 0
        }
      }
    });
  } catch (error) {
    console.error('Get teacher stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teacher statistics'
    });
  }
};

// @desc    Assign subject to a teacher
// @route   PUT /api/teachers/:id/assign-subject
// @access  Private (Admin)
const assignSubject = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Assign subject function placeholder'
    });
  } catch (error) {
    console.error('Assign subject error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning subject'
    });
  }
};

// @desc    Get teacher attendance records
// @route   GET /api/teachers/:id/attendance
// @access  Private (Admin, Teacher-self)
const getTeacherAttendance = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Get teacher attendance function placeholder'
    });
  } catch (error) {
    console.error('Get teacher attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teacher attendance'
    });
  }
};

// @desc    Get teacher schedule
// @route   GET /api/teachers/:id/schedule
// @access  Private (Admin, Teacher-self)
const getTeacherSchedule = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Get teacher schedule function placeholder'
    });
  } catch (error) {
    console.error('Get teacher schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teacher schedule'
    });
  }
};

module.exports = {
  getTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getTeachersByDepartment,
  getTeachersBySubject,
  assignClass,
  addRemark,
  updateAttendance,
  addPerformanceReview,
  getTeacherStats,
  assignSubject,
  getTeacherAttendance,
  getTeacherSchedule
};

