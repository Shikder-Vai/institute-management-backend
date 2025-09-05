const Course = require('../models/Course');
const { validationResult } = require('express-validator');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private (Admin, Teacher)
const getCourses = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { search, department, category, status, academicYear, semester } = req.query;
    
    // Build filter object
    let filter = {};
    
    if (search) {
      filter.$or = [
        { courseCode: new RegExp(search, 'i') },
        { courseName: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    
    if (department) filter.department = department;
    if (category) filter.category = category;
    if (status) filter.status = status;
    else filter.status = 'active'; // Default to active courses
    
    if (academicYear) filter['schedule.academicYear'] = academicYear;
    if (semester) filter['schedule.semester'] = semester;
    
    const courses = await Course.find(filter)
      .populate('instructors.teacher', 'employeeId user')
      .populate('instructors.teacher.user', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName')
      .sort({ department: 1, courseName: 1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Course.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: {
        courses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses'
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private (Admin, Teacher, Student)
const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructors.teacher', 'employeeId user subjects')
      .populate('instructors.teacher.user', 'firstName lastName email')
      .populate('prerequisites.course', 'courseCode courseName')
      .populate('feedback.student', 'studentId user')
      .populate('feedback.student.user', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName')
      .populate('lastModifiedBy', 'firstName lastName')
      .populate('remarks.addedBy', 'firstName lastName');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { course }
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching course'
    });
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Admin)
const createCourse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const courseData = {
      ...req.body,
      lastModifiedBy: req.user._id
    };
    
    const course = await Course.create(courseData);
    
    // Populate instructor details for response
    await course.populate('instructors.teacher', 'employeeId user');
    await course.populate('instructors.teacher.user', 'firstName lastName');
    
    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: { course }
    });
  } catch (error) {
    console.error('Create course error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course with this code already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating course'
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Admin)
const updateCourse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Update version if significant changes
    const significantFields = ['syllabus', 'assessment', 'schedule', 'prerequisites'];
    const hasSignificantChanges = significantFields.some(field => req.body[field]);
    
    if (hasSignificantChanges) {
      req.body.version = course.version + 1;
    }
    
    req.body.lastModifiedBy = req.user._id;
    
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('instructors.teacher', 'employeeId user')
     .populate('instructors.teacher.user', 'firstName lastName');
    
    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: { course: updatedCourse }
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating course'
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Admin only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Soft delete - change status to archived
    course.status = 'archived';
    course.lastModifiedBy = req.user._id;
    await course.save();
    
    res.status(200).json({
      success: true,
      message: 'Course archived successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting course'
    });
  }
};

// @desc    Get courses by department
// @route   GET /api/courses/department/:department
// @access  Private (Admin, Teacher)
const getCoursesByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    
    const courses = await Course.findByDepartment(department);
    
    res.status(200).json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    console.error('Get courses by department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses by department'
    });
  }
};

// @desc    Get courses by class
// @route   GET /api/courses/class/:className
// @access  Private (Admin, Teacher, Student)
const getCoursesByClass = async (req, res) => {
  try {
    const { className } = req.params;
    
    const courses = await Course.findByClass(className);
    
    res.status(200).json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    console.error('Get courses by class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses by class'
    });
  }
};

// @desc    Assign instructor to course
// @route   POST /api/courses/:id/assign-instructor
// @access  Private (Admin)
const assignInstructor = async (req, res) => {
  try {
    const { teacherId, role } = req.body;
    
    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID is required'
      });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    await course.addInstructor(teacherId, role);
    
    // Populate instructor details for response
    await course.populate('instructors.teacher', 'employeeId user');
    await course.populate('instructors.teacher.user', 'firstName lastName');
    
    res.status(200).json({
      success: true,
      message: 'Instructor assigned successfully',
      data: { instructors: course.instructors }
    });
  } catch (error) {
    console.error('Assign instructor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning instructor'
    });
  }
};

// @desc    Enroll student in course
// @route   POST /api/courses/:id/enroll
// @access  Private (Admin, Student)
const enrollStudent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    if (course.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Course is not active for enrollment'
      });
    }
    
    try {
      await course.enrollStudent();
      
      res.status(200).json({
        success: true,
        message: 'Student enrolled successfully',
        data: {
          enrollment: course.enrollment
        }
      });
    } catch (enrollError) {
      return res.status(400).json({
        success: false,
        message: enrollError.message
      });
    }
  } catch (error) {
    console.error('Enroll student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while enrolling student'
    });
  }
};

// @desc    Add feedback to course
// @route   POST /api/courses/:id/feedback
// @access  Private (Student)
const addFeedback = async (req, res) => {
  try {
    const { rating, comment, isAnonymous } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating is required and must be between 1 and 5'
      });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Check if user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can provide course feedback'
      });
    }
    
    await course.addFeedback(req.user.studentProfile, rating, comment, isAnonymous);
    
    res.status(200).json({
      success: true,
      message: 'Feedback added successfully'
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding feedback'
    });
  }
};

// @desc    Add remark to course
// @route   POST /api/courses/:id/remarks
// @access  Private (Admin, Teacher)
const addRemark = async (req, res) => {
  try {
    const { remark, type } = req.body;
    
    if (!remark) {
      return res.status(400).json({
        success: false,
        message: 'Remark is required'
      });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    await course.addRemark(remark, req.user._id, type);
    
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

// @desc    Approve course
// @route   PUT /api/courses/:id/approve
// @access  Private (Admin)
const approveCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    course.status = 'active';
    course.approvedBy = req.user._id;
    course.approvedDate = new Date();
    course.lastModifiedBy = req.user._id;
    
    await course.save();
    
    res.status(200).json({
      success: true,
      message: 'Course approved successfully'
    });
  } catch (error) {
    console.error('Approve course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while approving course'
    });
  }
};

// @desc    Get course statistics
// @route   GET /api/courses/stats
// @access  Private (Admin)
const getCourseStats = async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments({ status: 'active' });
    const draftCourses = await Course.countDocuments({ status: 'draft' });
    const archivedCourses = await Course.countDocuments({ status: 'archived' });
    
    // Get department-wise distribution
    const departmentDistribution = await Course.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    // Get category-wise distribution
    const categoryDistribution = await Course.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    // Get enrollment statistics
    const enrollmentStats = await Course.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: '$enrollment.maxStudents' },
          totalEnrolled: { $sum: '$enrollment.currentEnrollment' },
          averageRating: { $avg: '$statistics.averageRating' }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalCourses,
        draftCourses,
        archivedCourses,
        departmentDistribution,
        categoryDistribution,
        enrollmentStats: enrollmentStats[0] || {
          totalCapacity: 0,
          totalEnrolled: 0,
          averageRating: 0
        }
      }
    });
  } catch (error) {
    console.error('Get course stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching course statistics'
    });
  }
};

module.exports = {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoursesByDepartment,
  getCoursesByClass,
  assignInstructor,
  enrollStudent,
  addFeedback,
  addRemark,
  approveCourse,
  getCourseStats
};

