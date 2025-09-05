const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: [true, 'Timetable title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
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
  
  // Time Configuration
  timeSlots: [{
    slotNumber: {
      type: Number,
      required: [true, 'Slot number is required'],
      min: [1, 'Slot number must be at least 1']
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format']
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format']
    },
    duration: {
      type: Number, // in minutes
      required: [true, 'Duration is required'],
      min: [15, 'Duration must be at least 15 minutes'],
      max: [180, 'Duration cannot exceed 180 minutes']
    },
    type: {
      type: String,
      enum: ['regular', 'break', 'lunch', 'assembly', 'sports'],
      default: 'regular'
    }
  }],
  
  // Weekly Schedule
  schedule: [{
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: [true, 'Day is required']
    },
    periods: [{
      slotNumber: {
        type: Number,
        required: [true, 'Slot number is required']
      },
      course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
      },
      teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher'
      },
      subject: {
        type: String,
        required: [true, 'Subject is required']
      },
      room: {
        type: String,
        trim: true
      },
      type: {
        type: String,
        enum: ['lecture', 'practical', 'tutorial', 'seminar', 'exam', 'break', 'lunch', 'assembly', 'sports', 'free'],
        default: 'lecture'
      },
      notes: {
        type: String,
        maxlength: [200, 'Notes cannot exceed 200 characters']
      },
      isSubstitute: {
        type: Boolean,
        default: false
      },
      originalTeacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher'
      }
    }]
  }],
  
  // Validity Period
  effectiveFrom: {
    type: Date,
    required: [true, 'Effective from date is required']
  },
  effectiveTo: {
    type: Date,
    required: [true, 'Effective to date is required']
  },
  
  // Status and Flags
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedDate: Date,
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Approval Workflow
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'revision_required'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: Date,
  rejectionReason: String,
  
  // Version Control
  version: {
    type: Number,
    default: 1,
    min: [1, 'Version must be at least 1']
  },
  previousVersion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timetable'
  },
  
  // Conflict Management
  conflicts: [{
    type: {
      type: String,
      enum: ['teacher_clash', 'room_clash', 'resource_clash', 'time_overlap'],
      required: true
    },
    description: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    affectedPeriods: [{
      day: String,
      slotNumber: Number
    }],
    isResolved: {
      type: Boolean,
      default: false
    },
    resolvedDate: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolution: String
  }],
  
  // Statistics
  statistics: {
    totalPeriods: {
      type: Number,
      default: 0
    },
    teachingPeriods: {
      type: Number,
      default: 0
    },
    freePeriods: {
      type: Number,
      default: 0
    },
    breakPeriods: {
      type: Number,
      default: 0
    },
    utilizationPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Utilization percentage cannot be negative'],
      max: [100, 'Utilization percentage cannot exceed 100']
    }
  },
  
  // Special Events and Modifications
  specialEvents: [{
    date: {
      type: Date,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: String,
    type: {
      type: String,
      enum: ['holiday', 'exam', 'event', 'substitute', 'cancellation'],
      required: true
    },
    affectedPeriods: [{
      day: String,
      slotNumbers: [Number]
    }],
    alternativeArrangement: String
  }],
  
  // Notifications and Alerts
  notifications: [{
    type: {
      type: String,
      enum: ['conflict', 'change', 'reminder', 'alert'],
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
    sentDate: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  
  // Creation and Modification Info
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by is required']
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
      enum: ['general', 'conflict', 'change', 'approval'],
      default: 'general'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
timetableSchema.index({ class: 1, section: 1 });
timetableSchema.index({ academicYear: 1, semester: 1 });
timetableSchema.index({ status: 1 });
timetableSchema.index({ effectiveFrom: 1, effectiveTo: 1 });
timetableSchema.index({ 'schedule.periods.teacher': 1 });
timetableSchema.index({ 'schedule.periods.course': 1 });

// Virtual for full class name
timetableSchema.virtual('fullClassName').get(function() {
  return `${this.class}-${this.section}`;
});

// Virtual for active conflicts count
timetableSchema.virtual('activeConflictsCount').get(function() {
  return this.conflicts ? this.conflicts.filter(conflict => !conflict.isResolved).length : 0;
});

// Virtual for total working days
timetableSchema.virtual('totalWorkingDays').get(function() {
  return this.schedule ? this.schedule.length : 0;
});

// Pre-save middleware for validation and calculations
timetableSchema.pre('save', async function(next) {
  // Validate effective dates
  if (this.effectiveFrom && this.effectiveTo) {
    if (this.effectiveFrom >= this.effectiveTo) {
      return next(new Error('Effective from date must be before effective to date'));
    }
  }
  
  // Calculate statistics
  let totalPeriods = 0;
  let teachingPeriods = 0;
  let freePeriods = 0;
  let breakPeriods = 0;
  
  if (this.schedule) {
    this.schedule.forEach(day => {
      if (day.periods) {
        day.periods.forEach(period => {
          totalPeriods++;
          switch (period.type) {
            case 'lecture':
            case 'practical':
            case 'tutorial':
            case 'seminar':
              teachingPeriods++;
              break;
            case 'free':
              freePeriods++;
              break;
            case 'break':
            case 'lunch':
              breakPeriods++;
              break;
          }
        });
      }
    });
  }
  
  this.statistics.totalPeriods = totalPeriods;
  this.statistics.teachingPeriods = teachingPeriods;
  this.statistics.freePeriods = freePeriods;
  this.statistics.breakPeriods = breakPeriods;
  
  if (totalPeriods > 0) {
    this.statistics.utilizationPercentage = Math.round((teachingPeriods / totalPeriods) * 100);
  }
  
  next();
});

// Static method to find timetables by class
timetableSchema.statics.findByClass = function(className, section) {
  return this.find({ 
    class: className, 
    section: section, 
    status: 'active' 
  }).populate('schedule.periods.teacher', 'user employeeId')
    .populate('schedule.periods.teacher.user', 'firstName lastName')
    .populate('schedule.periods.course', 'courseCode courseName');
};

// Static method to find timetables by teacher
timetableSchema.statics.findByTeacher = function(teacherId) {
  return this.find({ 
    'schedule.periods.teacher': teacherId, 
    status: 'active' 
  }).populate('schedule.periods.course', 'courseCode courseName');
};

// Static method to find active timetables for academic year
timetableSchema.statics.findByAcademicYear = function(academicYear, semester) {
  const query = { 
    academicYear: academicYear, 
    status: 'active' 
  };
  
  if (semester) {
    query.semester = semester;
  }
  
  return this.find(query);
};

// Method to check for conflicts
timetableSchema.methods.checkConflicts = async function() {
  const conflicts = [];
  
  // Check for teacher conflicts
  const teacherSlots = new Map();
  
  this.schedule.forEach(daySchedule => {
    daySchedule.periods.forEach(period => {
      if (period.teacher && period.type !== 'free' && period.type !== 'break') {
        const key = `${daySchedule.day}-${period.slotNumber}-${period.teacher}`;
        
        if (teacherSlots.has(key)) {
          conflicts.push({
            type: 'teacher_clash',
            description: `Teacher has multiple classes at ${daySchedule.day} slot ${period.slotNumber}`,
            severity: 'high',
            affectedPeriods: [{
              day: daySchedule.day,
              slotNumber: period.slotNumber
            }]
          });
        } else {
          teacherSlots.set(key, true);
        }
      }
    });
  });
  
  // Check for room conflicts (if rooms are specified)
  const roomSlots = new Map();
  
  this.schedule.forEach(daySchedule => {
    daySchedule.periods.forEach(period => {
      if (period.room && period.type !== 'free' && period.type !== 'break') {
        const key = `${daySchedule.day}-${period.slotNumber}-${period.room}`;
        
        if (roomSlots.has(key)) {
          conflicts.push({
            type: 'room_clash',
            description: `Room ${period.room} is double-booked at ${daySchedule.day} slot ${period.slotNumber}`,
            severity: 'medium',
            affectedPeriods: [{
              day: daySchedule.day,
              slotNumber: period.slotNumber
            }]
          });
        } else {
          roomSlots.set(key, true);
        }
      }
    });
  });
  
  this.conflicts = conflicts;
  return this.save();
};

// Method to add special event
timetableSchema.methods.addSpecialEvent = function(eventData) {
  this.specialEvents.push({
    ...eventData,
    date: new Date(eventData.date)
  });
  return this.save();
};

// Method to substitute teacher
timetableSchema.methods.substituteTeacher = function(day, slotNumber, newTeacherId, reason) {
  const daySchedule = this.schedule.find(d => d.day === day);
  if (daySchedule) {
    const period = daySchedule.periods.find(p => p.slotNumber === slotNumber);
    if (period) {
      period.originalTeacher = period.teacher;
      period.teacher = newTeacherId;
      period.isSubstitute = true;
      period.notes = reason || 'Teacher substitution';
    }
  }
  return this.save();
};

// Method to add remark
timetableSchema.methods.addRemark = function(remark, addedBy, type = 'general') {
  this.remarks.push({
    remark,
    addedBy,
    type,
    date: new Date()
  });
  return this.save();
};

// Method to publish timetable
timetableSchema.methods.publish = function(publishedBy) {
  this.isPublished = true;
  this.publishedDate = new Date();
  this.publishedBy = publishedBy;
  this.status = 'active';
  return this.save();
};

module.exports = mongoose.model('Timetable', timetableSchema);

