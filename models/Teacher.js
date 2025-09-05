const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  // Basic Information
  employeeId: {
    type: String,
    unique: true,
    uppercase: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  
  // Employment Information
  joiningDate: {
    type: Date,
    required: [true, 'Joining date is required'],
    default: Date.now
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    enum: [
      'Principal',
      'Vice Principal', 
      'Head of Department',
      'Senior Teacher',
      'Teacher',
      'Assistant Teacher',
      'Trainee Teacher',
      'Substitute Teacher',
      'Lab Assistant',
      'Librarian',
      'Counselor',
      'Sports Teacher',
      'Art Teacher',
      'Music Teacher'
    ]
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: [
      'Mathematics',
      'Science',
      'English',
      'Hindi',
      'Social Studies',
      'Computer Science',
      'Physics',
      'Chemistry',
      'Biology',
      'Physical Education',
      'Arts',
      'Music',
      'Library',
      'Administration',
      'Other'
    ]
  },
  employmentType: {
    type: String,
    enum: ['permanent', 'temporary', 'contract', 'part-time'],
    default: 'permanent'
  },
  
  // Personal Information
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: [true, 'Gender is required']
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
    default: 'single'
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    uppercase: true
  },
  nationality: {
    type: String,
    default: 'Indian'
  },
  religion: String,
  category: {
    type: String,
    enum: ['General', 'OBC', 'SC', 'ST', 'Other']
  },
  
  // Contact Information (Additional to User model)
  alternatePhone: {
    type: String,
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  emergencyContact: {
    name: {
      type: String,
      required: [true, 'Emergency contact name is required']
    },
    relationship: {
      type: String,
      required: [true, 'Emergency contact relationship is required']
    },
    phone: {
      type: String,
      required: [true, 'Emergency contact phone is required'],
      match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
    }
  },
  
  // Educational Qualifications
  qualifications: [{
    degree: {
      type: String,
      required: [true, 'Degree is required']
    },
    subject: String,
    institution: {
      type: String,
      required: [true, 'Institution is required']
    },
    university: String,
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: 1950,
      max: new Date().getFullYear()
    },
    grade: String,
    percentage: {
      type: Number,
      min: 0,
      max: 100
    },
    certificateUrl: String
  }],
  
  // Teaching Information
  subjects: [{
    type: String,
    required: true
  }],
  classes: [{
    className: {
      type: String,
      required: true
    },
    section: {
      type: String,
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    isClassTeacher: {
      type: Boolean,
      default: false
    }
  }],
  specializations: [String],
  teachingExperience: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Salary Information
  salary: {
    basic: {
      type: Number,
      required: [true, 'Basic salary is required'],
      min: 0
    },
    allowances: {
      hra: { type: Number, default: 0 },
      da: { type: Number, default: 0 },
      ta: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    deductions: {
      pf: { type: Number, default: 0 },
      esi: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    effectiveDate: {
      type: Date,
      default: Date.now
    }
  },
  
  // Bank Information
  bankDetails: {
    accountNumber: {
      type: String,
      required: [true, 'Bank account number is required']
    },
    bankName: {
      type: String,
      required: [true, 'Bank name is required']
    },
    branchName: {
      type: String,
      required: [true, 'Branch name is required']
    },
    ifscCode: {
      type: String,
      required: [true, 'IFSC code is required'],
      match: [/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Please enter a valid IFSC code']
    },
    accountHolderName: {
      type: String,
      required: [true, 'Account holder name is required']
    }
  },
  
  // Documents
  documents: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: [
        'resume', 'photo', 'aadhar', 'pan', 'degree_certificate',
        'experience_certificate', 'relieving_letter', 'medical_certificate',
        'police_verification', 'other'
      ],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Attendance and Performance
  attendance: {
    totalWorkingDays: {
      type: Number,
      default: 0
    },
    presentDays: {
      type: Number,
      default: 0
    },
    leaveTaken: {
      type: Number,
      default: 0
    },
    attendancePercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Leave Information
  leaveBalance: {
    casual: { type: Number, default: 12 },
    sick: { type: Number, default: 12 },
    earned: { type: Number, default: 15 },
    maternity: { type: Number, default: 180 },
    paternity: { type: Number, default: 15 }
  },
  
  // Performance Reviews
  performanceReviews: [{
    reviewDate: {
      type: Date,
      required: true
    },
    reviewPeriod: {
      from: Date,
      to: Date
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    strengths: [String],
    areasOfImprovement: [String],
    goals: [String],
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comments: String
  }],
  
  // Training and Development
  trainings: [{
    title: {
      type: String,
      required: true
    },
    provider: String,
    startDate: Date,
    endDate: Date,
    duration: String,
    certificateUrl: String,
    status: {
      type: String,
      enum: ['completed', 'ongoing', 'planned'],
      default: 'planned'
    }
  }],
  
  // Status and Flags
  status: {
    type: String,
    enum: ['active', 'inactive', 'on_leave', 'terminated', 'retired'],
    default: 'active'
  },
  
  // Timetable
  timetable: [{
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
      required: true
    },
    periods: [{
      periodNumber: Number,
      startTime: String,
      endTime: String,
      subject: String,
      class: String,
      section: String
    }]
  }],
  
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
      enum: ['performance', 'disciplinary', 'appreciation', 'general'],
      default: 'general'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
teacherSchema.index({ employeeId: 1 });
teacherSchema.index({ user: 1 });
teacherSchema.index({ department: 1 });
teacherSchema.index({ designation: 1 });
teacherSchema.index({ status: 1 });
teacherSchema.index({ 'classes.className': 1, 'classes.section': 1 });

// Virtual for age calculation
teacherSchema.virtual('age').get(function() {
  if (this.dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
  return null;
});

// Virtual for total salary
teacherSchema.virtual('totalSalary').get(function() {
  if (this.salary) {
    const totalAllowances = Object.values(this.salary.allowances).reduce((sum, val) => sum + val, 0);
    const totalDeductions = Object.values(this.salary.deductions).reduce((sum, val) => sum + val, 0);
    return this.salary.basic + totalAllowances - totalDeductions;
  }
  return 0;
});

// Virtual for years of service
teacherSchema.virtual('yearsOfService').get(function() {
  if (this.joiningDate) {
    const today = new Date();
    const joining = new Date(this.joiningDate);
    return Math.floor((today - joining) / (365.25 * 24 * 60 * 60 * 1000));
  }
  return 0;
});

// Pre-save middleware to generate employee ID if not provided
teacherSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await this.constructor.countDocuments({
      employeeId: new RegExp(`^EMP${year}`)
    });
    this.employeeId = `EMP${year}${(count + 1).toString().padStart(4, '0')}`;
  }
  
  // Calculate attendance percentage
  if (this.attendance.totalWorkingDays > 0) {
    this.attendance.attendancePercentage = Math.round(
      (this.attendance.presentDays / this.attendance.totalWorkingDays) * 100
    );
  }
  
  next();
});

// Static method to find teachers by department
teacherSchema.statics.findByDepartment = function(department) {
  return this.find({ 
    department: department, 
    status: 'active' 
  }).populate('user', 'firstName lastName email phone profileImage');
};

// Static method to find teachers by subject
teacherSchema.statics.findBySubject = function(subject) {
  return this.find({ 
    subjects: subject, 
    status: 'active' 
  }).populate('user', 'firstName lastName email phone');
};

// Static method to search teachers
teacherSchema.statics.searchTeachers = function(searchTerm) {
  return this.find({
    $or: [
      { employeeId: new RegExp(searchTerm, 'i') },
      { department: new RegExp(searchTerm, 'i') },
      { designation: new RegExp(searchTerm, 'i') },
      { subjects: new RegExp(searchTerm, 'i') }
    ],
    status: 'active'
  }).populate('user', 'firstName lastName email phone');
};

// Method to add remark
teacherSchema.methods.addRemark = function(remark, addedBy, type = 'general') {
  this.remarks.push({
    remark,
    addedBy,
    type,
    date: new Date()
  });
  return this.save();
};

// Method to update attendance
teacherSchema.methods.updateAttendance = function(isPresent) {
  this.attendance.totalWorkingDays += 1;
  if (isPresent) {
    this.attendance.presentDays += 1;
  }
  this.attendance.attendancePercentage = Math.round(
    (this.attendance.presentDays / this.attendance.totalWorkingDays) * 100
  );
  return this.save();
};

// Method to assign class
teacherSchema.methods.assignClass = function(className, section, subject, isClassTeacher = false) {
  // Remove existing assignment for same class-section if exists
  this.classes = this.classes.filter(
    cls => !(cls.className === className && cls.section === section && cls.subject === subject)
  );
  
  this.classes.push({
    className,
    section,
    subject,
    isClassTeacher
  });
  
  return this.save();
};

module.exports = mongoose.model('Teacher', teacherSchema);

