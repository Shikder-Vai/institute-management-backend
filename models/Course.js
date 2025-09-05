const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  // Basic Information
  courseCode: {
    type: String,
    unique: true,
    uppercase: true,
    trim: true
  },
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true,
    maxlength: [100, 'Course name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Academic Information
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: [
      'Mathematics', 'Science', 'English', 'Hindi', 'Social Studies',
      'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Physical Education',
      'Arts', 'Music', 'Library', 'Administration', 'Other'
    ]
  },
  category: {
    type: String,
    enum: ['core', 'elective', 'practical', 'project', 'seminar'],
    default: 'core'
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  
  // Course Structure
  credits: {
    type: Number,
    min: [1, 'Credits must be at least 1'],
    max: [10, 'Credits cannot exceed 10'],
    default: 3
  },
  duration: {
    hours: {
      type: Number,
      required: [true, 'Duration in hours is required'],
      min: [1, 'Duration must be at least 1 hour']
    },
    weeks: {
      type: Number,
      default: 16
    }
  },
  
  // Class Information
  applicableClasses: [{
    className: {
      type: String,
      required: true
    },
    isCompulsory: {
      type: Boolean,
      default: true
    }
  }],
  
  // Prerequisites
  prerequisites: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    minimumGrade: {
      type: String,
      enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
      default: 'C'
    }
  }],
  
  // Syllabus and Content
  syllabus: {
    objectives: [String],
    topics: [{
      title: {
        type: String,
        required: true
      },
      description: String,
      duration: {
        type: Number, // in hours
        default: 2
      },
      resources: [String]
    }],
    learningOutcomes: [String],
    assessmentMethods: [String]
  },
  
  // Teaching Staff
  instructors: [{
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true
    },
    role: {
      type: String,
      enum: ['primary', 'assistant', 'guest'],
      default: 'primary'
    },
    assignedDate: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Schedule Information
  schedule: {
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY']
    },
    semester: {
      type: String,
      enum: ['1', '2', 'summer'],
      required: [true, 'Semester is required']
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required']
    }
  },
  
  // Enrollment Information
  enrollment: {
    maxStudents: {
      type: Number,
      default: 50,
      min: [1, 'Maximum students must be at least 1']
    },
    currentEnrollment: {
      type: Number,
      default: 0,
      min: [0, 'Current enrollment cannot be negative']
    },
    waitingList: {
      type: Number,
      default: 0,
      min: [0, 'Waiting list cannot be negative']
    }
  },
  
  // Assessment Structure
  assessment: {
    internal: {
      percentage: {
        type: Number,
        min: [0, 'Internal assessment percentage cannot be negative'],
        max: [100, 'Internal assessment percentage cannot exceed 100'],
        default: 40
      },
      components: [{
        name: {
          type: String,
          required: true
        },
        weightage: {
          type: Number,
          required: true,
          min: [0, 'Weightage cannot be negative'],
          max: [100, 'Weightage cannot exceed 100']
        },
        description: String
      }]
    },
    external: {
      percentage: {
        type: Number,
        min: [0, 'External assessment percentage cannot be negative'],
        max: [100, 'External assessment percentage cannot exceed 100'],
        default: 60
      },
      examType: {
        type: String,
        enum: ['written', 'practical', 'oral', 'project', 'mixed'],
        default: 'written'
      }
    },
    passingCriteria: {
      minimumMarks: {
        type: Number,
        min: [0, 'Minimum marks cannot be negative'],
        max: [100, 'Minimum marks cannot exceed 100'],
        default: 40
      },
      minimumAttendance: {
        type: Number,
        min: [0, 'Minimum attendance cannot be negative'],
        max: [100, 'Minimum attendance cannot exceed 100'],
        default: 75
      }
    }
  },
  
  // Resources and Materials
  resources: {
    textbooks: [{
      title: {
        type: String,
        required: true
      },
      author: String,
      publisher: String,
      edition: String,
      isbn: String,
      isRequired: {
        type: Boolean,
        default: true
      }
    }],
    referenceBooks: [{
      title: String,
      author: String,
      publisher: String
    }],
    onlineResources: [{
      title: String,
      url: String,
      description: String
    }],
    equipment: [String],
    software: [String]
  },
  
  // Status and Flags
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft'
  },
  isElective: {
    type: Boolean,
    default: false
  },
  hasLab: {
    type: Boolean,
    default: false
  },
  hasProject: {
    type: Boolean,
    default: false
  },
  
  // Feedback and Reviews
  feedback: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    },
    isAnonymous: {
      type: Boolean,
      default: false
    }
  }],
  
  // Statistics
  statistics: {
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Average rating cannot be negative'],
      max: [5, 'Average rating cannot exceed 5']
    },
    totalFeedbacks: {
      type: Number,
      default: 0,
      min: [0, 'Total feedbacks cannot be negative']
    },
    passRate: {
      type: Number,
      default: 0,
      min: [0, 'Pass rate cannot be negative'],
      max: [100, 'Pass rate cannot exceed 100']
    },
    averageGrade: {
      type: String,
      enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', '']
    }
  },
  
  // Approval and Versioning
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: Date,
  version: {
    type: Number,
    default: 1,
    min: [1, 'Version must be at least 1']
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Notes and Remarks
  remarks: [{
    date: {
      type: Date,
      default: Date.now
    },
    remark: {
      type: String,
      required: true
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    type: {
      type: String,
      enum: ['general', 'academic', 'administrative', 'feedback'],
      default: 'general'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
courseSchema.index({ courseCode: 1 });
courseSchema.index({ courseName: 1 });
courseSchema.index({ department: 1 });
courseSchema.index({ status: 1 });
courseSchema.index({ 'schedule.academicYear': 1, 'schedule.semester': 1 });
courseSchema.index({ 'applicableClasses.className': 1 });

// Virtual for enrollment percentage
courseSchema.virtual('enrollmentPercentage').get(function() {
  if (this.enrollment.maxStudents > 0) {
    return Math.round((this.enrollment.currentEnrollment / this.enrollment.maxStudents) * 100);
  }
  return 0;
});

// Virtual for available seats
courseSchema.virtual('availableSeats').get(function() {
  return Math.max(0, this.enrollment.maxStudents - this.enrollment.currentEnrollment);
});

// Virtual for total assessment weightage validation
courseSchema.virtual('totalAssessmentPercentage').get(function() {
  return this.assessment.internal.percentage + this.assessment.external.percentage;
});

// Pre-save middleware to generate course code if not provided
courseSchema.pre('save', async function(next) {
  if (!this.courseCode) {
    const deptCode = this.department.substring(0, 3).toUpperCase();
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await this.constructor.countDocuments({
      courseCode: new RegExp(`^${deptCode}${year}`)
    });
    this.courseCode = `${deptCode}${year}${(count + 1).toString().padStart(3, '0')}`;
  }
  
  // Validate schedule dates
  if (this.schedule.startDate && this.schedule.endDate) {
    if (this.schedule.startDate >= this.schedule.endDate) {
      return next(new Error('Start date must be before end date'));
    }
  }
  
  // Validate assessment percentages
  if (this.assessment.internal.percentage + this.assessment.external.percentage !== 100) {
    return next(new Error('Internal and external assessment percentages must sum to 100'));
  }
  
  // Update statistics
  if (this.feedback.length > 0) {
    const totalRating = this.feedback.reduce((sum, fb) => sum + (fb.rating || 0), 0);
    this.statistics.averageRating = Math.round((totalRating / this.feedback.length) * 10) / 10;
    this.statistics.totalFeedbacks = this.feedback.length;
  }
  
  next();
});

// Static method to find courses by department
courseSchema.statics.findByDepartment = function(department) {
  return this.find({ 
    department: department, 
    status: 'active' 
  }).populate('instructors.teacher', 'user employeeId')
    .populate('instructors.teacher.user', 'firstName lastName');
};

// Static method to find courses by class
courseSchema.statics.findByClass = function(className) {
  return this.find({ 
    'applicableClasses.className': className, 
    status: 'active' 
  }).populate('instructors.teacher', 'user employeeId')
    .populate('instructors.teacher.user', 'firstName lastName');
};

// Static method to search courses
courseSchema.statics.searchCourses = function(searchTerm) {
  return this.find({
    $or: [
      { courseCode: new RegExp(searchTerm, 'i') },
      { courseName: new RegExp(searchTerm, 'i') },
      { department: new RegExp(searchTerm, 'i') },
      { description: new RegExp(searchTerm, 'i') }
    ],
    status: 'active'
  });
};

// Method to add instructor
courseSchema.methods.addInstructor = function(teacherId, role = 'primary') {
  // Remove existing assignment for same teacher
  this.instructors = this.instructors.filter(
    inst => inst.teacher.toString() !== teacherId.toString()
  );
  
  this.instructors.push({
    teacher: teacherId,
    role,
    assignedDate: new Date()
  });
  
  return this.save();
};

// Method to enroll student
courseSchema.methods.enrollStudent = function() {
  if (this.enrollment.currentEnrollment < this.enrollment.maxStudents) {
    this.enrollment.currentEnrollment += 1;
    return this.save();
  } else {
    throw new Error('Course is full');
  }
};

// Method to unenroll student
courseSchema.methods.unenrollStudent = function() {
  if (this.enrollment.currentEnrollment > 0) {
    this.enrollment.currentEnrollment -= 1;
    return this.save();
  }
  return this.save();
};

// Method to add feedback
courseSchema.methods.addFeedback = function(studentId, rating, comment, isAnonymous = false) {
  // Remove existing feedback from same student
  this.feedback = this.feedback.filter(
    fb => fb.student.toString() !== studentId.toString()
  );
  
  this.feedback.push({
    student: studentId,
    rating,
    comment,
    isAnonymous,
    date: new Date()
  });
  
  return this.save();
};

// Method to add remark
courseSchema.methods.addRemark = function(remark, addedBy, type = 'general') {
  this.remarks.push({
    remark,
    addedBy,
    type,
    date: new Date()
  });
  return this.save();
};

module.exports = mongoose.model('Course', courseSchema);

