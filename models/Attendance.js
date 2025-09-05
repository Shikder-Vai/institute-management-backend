const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  // Basic Information
  date: {
    type: Date,
    required: [true, 'Date is required'],
    index: true
  },
  
  // Academic Information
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
  
  // Class Information
  class: {
    type: String,
    required: [true, 'Class is required'],
    trim: true
  },
  section: {
    type: String,
    required: [true, 'Section is required'],
    trim: true,
    uppercase: true
  },
  
  // Period Information
  period: {
    number: {
      type: Number,
      required: [true, 'Period number is required'],
      min: [1, 'Period number must be at least 1']
    },
    subject: {
      type: String,
      required: [true, 'Subject is required']
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Teacher is required']
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    startTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format']
    },
    endTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format']
    }
  },
  
  // Student Attendance Records
  studentAttendance: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required']
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'excused', 'sick', 'leave'],
      required: [true, 'Attendance status is required']
    },
    arrivalTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Arrival time must be in HH:MM format']
    },
    departureTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Departure time must be in HH:MM format']
    },
    lateMinutes: {
      type: Number,
      default: 0,
      min: [0, 'Late minutes cannot be negative']
    },
    remarks: {
      type: String,
      maxlength: [200, 'Remarks cannot exceed 200 characters']
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Marked by is required']
    },
    markedAt: {
      type: Date,
      default: Date.now
    },
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    modifiedAt: Date,
    modificationReason: String
  }],
  
  // Teacher Attendance
  teacherAttendance: {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Teacher reference is required']
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'on_leave', 'sick_leave', 'substitute'],
      required: [true, 'Teacher attendance status is required']
    },
    arrivalTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Arrival time must be in HH:MM format']
    },
    departureTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Departure time must be in HH:MM format']
    },
    substituteTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher'
    },
    remarks: {
      type: String,
      maxlength: [200, 'Remarks cannot exceed 200 characters']
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Marked by is required']
    },
    markedAt: {
      type: Date,
      default: Date.now
    }
  },
  
  // Attendance Statistics
  statistics: {
    totalStudents: {
      type: Number,
      default: 0,
      min: [0, 'Total students cannot be negative']
    },
    presentStudents: {
      type: Number,
      default: 0,
      min: [0, 'Present students cannot be negative']
    },
    absentStudents: {
      type: Number,
      default: 0,
      min: [0, 'Absent students cannot be negative']
    },
    lateStudents: {
      type: Number,
      default: 0,
      min: [0, 'Late students cannot be negative']
    },
    attendancePercentage: {
      type: Number,
      default: 0,
      min: [0, 'Attendance percentage cannot be negative'],
      max: [100, 'Attendance percentage cannot exceed 100']
    }
  },
  
  // Status and Flags
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'locked'],
    default: 'draft'
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  lockReason: String,
  lockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lockedAt: Date,
  
  // Approval Workflow
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  submittedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  
  // Weather and Environmental Factors
  weatherCondition: {
    type: String,
    enum: ['sunny', 'rainy', 'cloudy', 'stormy', 'foggy', 'extreme_weather']
  },
  environmentalFactors: [{
    type: String,
    enum: ['transport_strike', 'festival', 'emergency', 'natural_disaster', 'other']
  }],
  
  // Notifications and Alerts
  notifications: [{
    type: {
      type: String,
      enum: ['low_attendance', 'absent_student', 'late_arrival', 'teacher_absent'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    recipients: [{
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
  
  // Integration with Biometric/RFID Systems
  biometricData: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    deviceId: String,
    timestamp: Date,
    method: {
      type: String,
      enum: ['fingerprint', 'face_recognition', 'rfid_card', 'qr_code']
    },
    confidence: {
      type: Number,
      min: [0, 'Confidence cannot be negative'],
      max: [100, 'Confidence cannot exceed 100']
    }
  }],
  
  // Notes and Remarks
  generalRemarks: {
    type: String,
    maxlength: [500, 'General remarks cannot exceed 500 characters']
  },
  
  // Audit Trail
  auditTrail: [{
    action: {
      type: String,
      enum: ['created', 'updated', 'submitted', 'approved', 'locked', 'unlocked'],
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String,
    previousValues: mongoose.Schema.Types.Mixed
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for better performance
attendanceSchema.index({ date: 1, class: 1, section: 1 });
attendanceSchema.index({ date: 1, 'period.teacher': 1 });
attendanceSchema.index({ academicYear: 1, semester: 1 });
attendanceSchema.index({ 'studentAttendance.student': 1, date: 1 });
attendanceSchema.index({ status: 1 });

// Virtual for full class name
attendanceSchema.virtual('fullClassName').get(function() {
  return `${this.class}-${this.section}`;
});

// Virtual for day of week
attendanceSchema.virtual('dayOfWeek').get(function() {
  if (this.date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[this.date.getDay()];
  }
  return null;
});

// Pre-save middleware to calculate statistics
attendanceSchema.pre('save', function(next) {
  if (this.studentAttendance && this.studentAttendance.length > 0) {
    const totalStudents = this.studentAttendance.length;
    const presentStudents = this.studentAttendance.filter(
      att => att.status === 'present' || att.status === 'late'
    ).length;
    const absentStudents = this.studentAttendance.filter(
      att => att.status === 'absent'
    ).length;
    const lateStudents = this.studentAttendance.filter(
      att => att.status === 'late'
    ).length;
    
    this.statistics.totalStudents = totalStudents;
    this.statistics.presentStudents = presentStudents;
    this.statistics.absentStudents = absentStudents;
    this.statistics.lateStudents = lateStudents;
    
    if (totalStudents > 0) {
      this.statistics.attendancePercentage = Math.round((presentStudents / totalStudents) * 100);
    }
  }
  
  next();
});

// Static method to get attendance by date range
attendanceSchema.statics.findByDateRange = function(startDate, endDate, filters = {}) {
  const query = {
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    },
    ...filters
  };
  
  return this.find(query)
    .populate('studentAttendance.student', 'studentId user')
    .populate('studentAttendance.student.user', 'firstName lastName')
    .populate('period.teacher', 'employeeId user')
    .populate('period.teacher.user', 'firstName lastName')
    .populate('teacherAttendance.teacher', 'employeeId user')
    .populate('teacherAttendance.teacher.user', 'firstName lastName');
};

// Static method to get student attendance summary
attendanceSchema.statics.getStudentAttendanceSummary = async function(studentId, startDate, endDate) {
  const pipeline = [
    {
      $match: {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        'studentAttendance.student': new mongoose.Types.ObjectId(studentId)
      }
    },
    {
      $unwind: '$studentAttendance'
    },
    {
      $match: {
        'studentAttendance.student': new mongoose.Types.ObjectId(studentId)
      }
    },
    {
      $group: {
        _id: '$studentAttendance.status',
        count: { $sum: 1 }
      }
    }
  ];
  
  return this.aggregate(pipeline);
};

// Static method to get class attendance statistics
attendanceSchema.statics.getClassAttendanceStats = async function(className, section, startDate, endDate) {
  const pipeline = [
    {
      $match: {
        class: className,
        section: section,
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: 1 },
        averageAttendance: { $avg: '$statistics.attendancePercentage' },
        totalPresent: { $sum: '$statistics.presentStudents' },
        totalAbsent: { $sum: '$statistics.absentStudents' },
        totalLate: { $sum: '$statistics.lateStudents' }
      }
    }
  ];
  
  return this.aggregate(pipeline);
};

// Method to mark student attendance
attendanceSchema.methods.markStudentAttendance = function(studentId, status, markedBy, remarks = '') {
  const existingRecord = this.studentAttendance.find(
    att => att.student.toString() === studentId.toString()
  );
  
  if (existingRecord) {
    // Update existing record
    existingRecord.status = status;
    existingRecord.remarks = remarks;
    existingRecord.modifiedBy = markedBy;
    existingRecord.modifiedAt = new Date();
  } else {
    // Add new record
    this.studentAttendance.push({
      student: studentId,
      status: status,
      remarks: remarks,
      markedBy: markedBy,
      markedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to bulk mark attendance
attendanceSchema.methods.bulkMarkAttendance = function(attendanceData, markedBy) {
  attendanceData.forEach(data => {
    const existingRecord = this.studentAttendance.find(
      att => att.student.toString() === data.studentId.toString()
    );
    
    if (existingRecord) {
      existingRecord.status = data.status;
      existingRecord.remarks = data.remarks || '';
      existingRecord.modifiedBy = markedBy;
      existingRecord.modifiedAt = new Date();
    } else {
      this.studentAttendance.push({
        student: data.studentId,
        status: data.status,
        remarks: data.remarks || '',
        markedBy: markedBy,
        markedAt: new Date()
      });
    }
  });
  
  return this.save();
};

// Method to lock attendance
attendanceSchema.methods.lockAttendance = function(lockedBy, reason = '') {
  this.isLocked = true;
  this.status = 'locked';
  this.lockedBy = lockedBy;
  this.lockedAt = new Date();
  this.lockReason = reason;
  
  // Add to audit trail
  this.auditTrail.push({
    action: 'locked',
    performedBy: lockedBy,
    timestamp: new Date(),
    details: reason
  });
  
  return this.save();
};

// Method to submit attendance for approval
attendanceSchema.methods.submitForApproval = function(submittedBy) {
  this.status = 'submitted';
  this.submittedBy = submittedBy;
  this.submittedAt = new Date();
  
  // Add to audit trail
  this.auditTrail.push({
    action: 'submitted',
    performedBy: submittedBy,
    timestamp: new Date(),
    details: 'Submitted for approval'
  });
  
  return this.save();
};

// Method to approve attendance
attendanceSchema.methods.approveAttendance = function(approvedBy) {
  this.status = 'approved';
  this.approvedBy = approvedBy;
  this.approvedAt = new Date();
  
  // Add to audit trail
  this.auditTrail.push({
    action: 'approved',
    performedBy: approvedBy,
    timestamp: new Date(),
    details: 'Attendance approved'
  });
  
  return this.save();
};

// Method to generate low attendance alerts
attendanceSchema.methods.generateAlerts = function() {
  const alerts = [];
  
  // Check for low attendance
  if (this.statistics.attendancePercentage < 75) {
    alerts.push({
      type: 'low_attendance',
      message: `Low attendance alert: ${this.statistics.attendancePercentage}% attendance in ${this.fullClassName}`,
      recipients: [] // Will be populated with relevant users
    });
  }
  
  // Check for absent students
  const absentStudents = this.studentAttendance.filter(att => att.status === 'absent');
  if (absentStudents.length > 0) {
    alerts.push({
      type: 'absent_student',
      message: `${absentStudents.length} students absent in ${this.fullClassName}`,
      recipients: []
    });
  }
  
  this.notifications = alerts;
  return this.save();
};

module.exports = mongoose.model('Attendance', attendanceSchema);

