const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  // Basic Information
  examName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  examCode: {
    type: String,
    unique: true,
    sparse: true
  },
  description: {
    type: String,
    maxlength: 500
  },
  
  // Academic Information
  academicYear: {
    type: String,
    required: true,
    match: /^\d{4}-\d{4}$/
  },
  semester: {
    type: String,
    required: true,
    enum: ['1', '2', 'summer']
  },
  examType: {
    type: String,
    required: true,
    enum: ['midterm', 'final', 'unit_test', 'assignment', 'project', 'practical', 'viva', 'quiz', 'other']
  },
  
  // Course and Class Information
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  applicableClasses: [{
    className: {
      type: String,
      required: true
    },
    section: {
      type: String,
      required: true
    },
    isCompulsory: {
      type: Boolean,
      default: true
    }
  }],
  
  // Scheduling Information
  schedule: {
    examDate: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    duration: {
      type: Number,
      required: true,
      min: 15,
      max: 480 // 8 hours max
    },
    venue: {
      type: String,
      required: true
    },
    seatingArrangement: {
      type: String,
      enum: ['normal', 'alternate', 'random', 'roll_number_wise'],
      default: 'normal'
    }
  },
  
  // Exam Configuration
  configuration: {
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 1000
    },
    passingMarks: {
      type: Number,
      required: true,
      min: 0
    },
    gradingSystem: {
      type: String,
      enum: ['percentage', 'gpa', 'letter_grade', 'pass_fail'],
      default: 'percentage'
    },
    negativeMarking: {
      enabled: {
        type: Boolean,
        default: false
      },
      deduction: {
        type: Number,
        min: 0,
        max: 1
      }
    },
    allowCalculator: {
      type: Boolean,
      default: false
    },
    allowFormula: {
      type: Boolean,
      default: false
    }
  },
  
  // Question Paper Details
  questionPaper: {
    totalQuestions: {
      type: Number,
      min: 1
    },
    sections: [{
      sectionName: {
        type: String,
        required: true
      },
      instructions: String,
      questions: [{
        questionNumber: Number,
        questionText: String,
        marks: Number,
        questionType: {
          type: String,
          enum: ['mcq', 'short_answer', 'long_answer', 'numerical', 'true_false', 'fill_blank']
        },
        options: [String], // For MCQ
        correctAnswer: String,
        keywords: [String], // For evaluation
        difficulty: {
          type: String,
          enum: ['easy', 'medium', 'hard'],
          default: 'medium'
        }
      }]
    }],
    instructions: [String],
    attachments: [{
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  
  // Supervision and Invigilation
  supervision: {
    chiefInvigilator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher'
    },
    invigilators: [{
      teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher'
      },
      role: {
        type: String,
        enum: ['primary', 'assistant', 'roving'],
        default: 'primary'
      },
      assignedRows: [String],
      contactNumber: String
    }],
    instructions: [String]
  },
  
  // Student Registration
  registeredStudents: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    registrationDate: {
      type: Date,
      default: Date.now
    },
    seatNumber: String,
    rollNumber: String,
    isEligible: {
      type: Boolean,
      default: true
    },
    eligibilityRemarks: String,
    specialAccommodations: [String]
  }],
  
  // Results and Grading
  results: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    marksObtained: {
      type: Number,
      min: 0
    },
    sectionWiseMarks: [{
      sectionName: String,
      marksObtained: Number,
      maxMarks: Number
    }],
    grade: String,
    percentage: Number,
    rank: Number,
    status: {
      type: String,
      enum: ['pass', 'fail', 'absent', 'disqualified', 'pending'],
      default: 'pending'
    },
    remarks: String,
    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher'
    },
    evaluatedAt: Date,
    isPublished: {
      type: Boolean,
      default: false
    }
  }],
  
  // Statistics
  statistics: {
    totalRegistered: {
      type: Number,
      default: 0
    },
    totalAppeared: {
      type: Number,
      default: 0
    },
    totalAbsent: {
      type: Number,
      default: 0
    },
    passCount: {
      type: Number,
      default: 0
    },
    failCount: {
      type: Number,
      default: 0
    },
    averageMarks: {
      type: Number,
      default: 0
    },
    highestMarks: {
      type: Number,
      default: 0
    },
    lowestMarks: {
      type: Number,
      default: 0
    },
    passPercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Status and Workflow
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'ongoing', 'completed', 'cancelled', 'postponed'],
    default: 'draft'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  
  // Audit Trail
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Notifications and Alerts
  notifications: [{
    type: {
      type: String,
      enum: ['reminder', 'schedule_change', 'result_published', 'registration_open', 'registration_closed']
    },
    message: String,
    sentTo: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    sentAt: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  
  // Remarks and Comments
  remarks: [{
    text: {
      type: String,
      required: true
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['general', 'issue', 'improvement', 'appreciation'],
      default: 'general'
    }
  }],
  
  // Version Control
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
examSchema.index({ examCode: 1 });
examSchema.index({ academicYear: 1, semester: 1 });
examSchema.index({ 'schedule.examDate': 1 });
examSchema.index({ course: 1 });
examSchema.index({ status: 1 });
examSchema.index({ createdBy: 1 });

// Virtual fields
examSchema.virtual('fullExamName').get(function() {
  return `${this.examName} - ${this.academicYear} (${this.semester})`;
});

examSchema.virtual('isUpcoming').get(function() {
  return this.schedule.examDate > new Date();
});

examSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed';
});

examSchema.virtual('attendancePercentage').get(function() {
  if (this.statistics.totalRegistered === 0) return 0;
  return Math.round((this.statistics.totalAppeared / this.statistics.totalRegistered) * 100);
});

// Pre-save middleware
examSchema.pre('save', async function(next) {
  if (this.isNew && !this.examCode) {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await this.constructor.countDocuments({
      examCode: { $regex: `^EXM${year}` }
    });
    this.examCode = `EXM${year}${String(count + 1).padStart(3, '0')}`;
  }
  
  // Calculate passing marks if not provided
  if (!this.configuration.passingMarks) {
    this.configuration.passingMarks = Math.ceil(this.configuration.totalMarks * 0.4); // 40% passing
  }
  
  next();
});

// Instance methods
examSchema.methods.registerStudent = async function(studentId, seatNumber, rollNumber) {
  const existingRegistration = this.registeredStudents.find(
    reg => reg.student.toString() === studentId.toString()
  );
  
  if (existingRegistration) {
    throw new Error('Student is already registered for this exam');
  }
  
  this.registeredStudents.push({
    student: studentId,
    seatNumber,
    rollNumber,
    registrationDate: new Date()
  });
  
  this.statistics.totalRegistered = this.registeredStudents.length;
  await this.save();
};

examSchema.methods.addResult = async function(studentId, marksObtained, sectionWiseMarks, evaluatedBy) {
  const existingResult = this.results.find(
    result => result.student.toString() === studentId.toString()
  );
  
  if (existingResult) {
    // Update existing result
    existingResult.marksObtained = marksObtained;
    existingResult.sectionWiseMarks = sectionWiseMarks;
    existingResult.evaluatedBy = evaluatedBy;
    existingResult.evaluatedAt = new Date();
  } else {
    // Add new result
    this.results.push({
      student: studentId,
      marksObtained,
      sectionWiseMarks,
      evaluatedBy,
      evaluatedAt: new Date()
    });
  }
  
  // Calculate grade and percentage
  const result = existingResult || this.results[this.results.length - 1];
  result.percentage = Math.round((marksObtained / this.configuration.totalMarks) * 100);
  result.status = marksObtained >= this.configuration.passingMarks ? 'pass' : 'fail';
  
  // Calculate grade based on percentage
  if (result.percentage >= 90) result.grade = 'A+';
  else if (result.percentage >= 80) result.grade = 'A';
  else if (result.percentage >= 70) result.grade = 'B+';
  else if (result.percentage >= 60) result.grade = 'B';
  else if (result.percentage >= 50) result.grade = 'C+';
  else if (result.percentage >= 40) result.grade = 'C';
  else result.grade = 'F';
  
  await this.calculateStatistics();
  await this.save();
};

examSchema.methods.calculateStatistics = async function() {
  const results = this.results;
  const totalResults = results.length;
  
  if (totalResults === 0) return;
  
  this.statistics.totalAppeared = results.filter(r => r.status !== 'absent').length;
  this.statistics.totalAbsent = results.filter(r => r.status === 'absent').length;
  this.statistics.passCount = results.filter(r => r.status === 'pass').length;
  this.statistics.failCount = results.filter(r => r.status === 'fail').length;
  
  const validResults = results.filter(r => r.marksObtained !== undefined && r.status !== 'absent');
  
  if (validResults.length > 0) {
    const totalMarks = validResults.reduce((sum, r) => sum + r.marksObtained, 0);
    this.statistics.averageMarks = Math.round(totalMarks / validResults.length);
    this.statistics.highestMarks = Math.max(...validResults.map(r => r.marksObtained));
    this.statistics.lowestMarks = Math.min(...validResults.map(r => r.marksObtained));
    this.statistics.passPercentage = Math.round((this.statistics.passCount / validResults.length) * 100);
  }
  
  // Calculate ranks
  const sortedResults = validResults.sort((a, b) => b.marksObtained - a.marksObtained);
  sortedResults.forEach((result, index) => {
    result.rank = index + 1;
  });
};

examSchema.methods.publishResults = async function(publishedBy) {
  this.results.forEach(result => {
    result.isPublished = true;
  });
  
  this.publishedBy = publishedBy;
  this.isPublished = true;
  
  // Generate notification
  this.notifications.push({
    type: 'result_published',
    message: `Results for ${this.examName} have been published`,
    sentTo: this.registeredStudents.map(reg => reg.student),
    sentAt: new Date()
  });
  
  await this.save();
};

// Static methods
examSchema.statics.findByClass = function(className, section) {
  return this.find({
    'applicableClasses.className': className,
    'applicableClasses.section': section,
    status: { $ne: 'cancelled' }
  }).populate('course', 'courseName courseCode')
    .populate('supervision.chiefInvigilator', 'employeeId user')
    .populate('supervision.invigilators.teacher', 'employeeId user')
    .sort({ 'schedule.examDate': 1 });
};

examSchema.statics.findUpcoming = function(days = 7) {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + days);
  
  return this.find({
    'schedule.examDate': {
      $gte: startDate,
      $lte: endDate
    },
    status: { $in: ['scheduled', 'ongoing'] }
  }).populate('course', 'courseName courseCode')
    .sort({ 'schedule.examDate': 1 });
};

examSchema.statics.getExamStatistics = function(academicYear, semester) {
  return this.aggregate([
    {
      $match: {
        academicYear,
        semester,
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalExams: { $sum: 1 },
        totalStudentsAppeared: { $sum: '$statistics.totalAppeared' },
        totalStudentsRegistered: { $sum: '$statistics.totalRegistered' },
        averagePassPercentage: { $avg: '$statistics.passPercentage' },
        examTypes: {
          $push: {
            type: '$examType',
            count: 1
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Exam', examSchema);

