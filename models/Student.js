const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Basic Information
  studentId: {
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
  
  // Academic Information
  admissionDate: {
    type: Date,
    required: [true, 'Admission date is required'],
    default: Date.now
  },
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
  rollNumber: {
    type: String,
    required: [true, 'Roll number is required'],
    trim: true
  },
  academicYear: {
    type: String,
    required: [true, 'Academic year is required'],
    match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY']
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
  
  // Guardian Information
  guardians: [{
    name: {
      type: String,
      required: [true, 'Guardian name is required']
    },
    relationship: {
      type: String,
      required: [true, 'Relationship is required'],
      enum: ['father', 'mother', 'guardian', 'other']
    },
    phone: {
      type: String,
      required: [true, 'Guardian phone is required'],
      match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    occupation: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' }
    },
    isEmergencyContact: {
      type: Boolean,
      default: false
    }
  }],
  
  // Academic Records
  previousSchool: {
    name: String,
    address: String,
    lastClass: String,
    tcNumber: String, // Transfer Certificate Number
    tcDate: Date
  },
  
  // Medical Information
  medicalInfo: {
    allergies: [String],
    medications: [String],
    medicalConditions: [String],
    emergencyMedicalContact: {
      name: String,
      phone: String,
      relationship: String
    }
  },
  
  // Transport Information
  transport: {
    busRoute: String,
    pickupPoint: String,
    dropPoint: String,
    isTransportRequired: {
      type: Boolean,
      default: false
    }
  },
  
  // Fee Information
  feeStructure: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeeStructure'
  },
  feeStatus: {
    type: String,
    enum: ['paid', 'pending', 'overdue', 'partial'],
    default: 'pending'
  },
  
  // Status and Flags
  status: {
    type: String,
    enum: ['active', 'inactive', 'transferred', 'graduated', 'dropped'],
    default: 'active'
  },
  isHostelResident: {
    type: Boolean,
    default: false
  },
  hostelRoom: String,
  
  // Documents
  documents: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['birth_certificate', 'transfer_certificate', 'marksheet', 'photo', 'aadhar', 'other'],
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
  
  // Academic Performance
  currentGPA: {
    type: Number,
    min: 0,
    max: 10
  },
  attendance: {
    totalDays: {
      type: Number,
      default: 0
    },
    presentDays: {
      type: Number,
      default: 0
    },
    attendancePercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Extracurricular Activities
  activities: [{
    name: String,
    type: {
      type: String,
      enum: ['sports', 'cultural', 'academic', 'social', 'other']
    },
    achievements: [String],
    participationDate: Date
  }],
  
  // Disciplinary Records
  disciplinaryRecords: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['warning', 'suspension', 'detention', 'other']
    },
    description: {
      type: String,
      required: true
    },
    actionTaken: String,
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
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
      enum: ['academic', 'behavioral', 'medical', 'general'],
      default: 'general'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
studentSchema.index({ studentId: 1 });
studentSchema.index({ user: 1 });
studentSchema.index({ class: 1, section: 1 });
studentSchema.index({ rollNumber: 1, class: 1, section: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ academicYear: 1 });

// Virtual for age calculation
studentSchema.virtual('age').get(function() {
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

// Virtual for full class name
studentSchema.virtual('fullClassName').get(function() {
  return `${this.class}-${this.section}`;
});

// Pre-save middleware to generate student ID if not provided
studentSchema.pre('save', async function(next) {
  if (!this.studentId) {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await this.constructor.countDocuments({
      studentId: new RegExp(`^STU${year}`)
    });
    this.studentId = `STU${year}${(count + 1).toString().padStart(4, '0')}`;
  }
  
  // Calculate attendance percentage
  if (this.attendance.totalDays > 0) {
    this.attendance.attendancePercentage = Math.round(
      (this.attendance.presentDays / this.attendance.totalDays) * 100
    );
  }
  
  next();
});

// Static method to find students by class and section
studentSchema.statics.findByClass = function(className, section) {
  return this.find({ 
    class: className, 
    section: section, 
    status: 'active' 
  }).populate('user', 'firstName lastName email phone profileImage');
};

// Static method to search students
studentSchema.statics.searchStudents = function(searchTerm) {
  return this.find({
    $or: [
      { studentId: new RegExp(searchTerm, 'i') },
      { rollNumber: new RegExp(searchTerm, 'i') },
      { class: new RegExp(searchTerm, 'i') },
      { section: new RegExp(searchTerm, 'i') }
    ],
    status: 'active'
  }).populate('user', 'firstName lastName email phone');
};

// Method to add remark
studentSchema.methods.addRemark = function(remark, addedBy, type = 'general') {
  this.remarks.push({
    remark,
    addedBy,
    type,
    date: new Date()
  });
  return this.save();
};

// Method to update attendance
studentSchema.methods.updateAttendance = function(isPresent) {
  this.attendance.totalDays += 1;
  if (isPresent) {
    this.attendance.presentDays += 1;
  }
  this.attendance.attendancePercentage = Math.round(
    (this.attendance.presentDays / this.attendance.totalDays) * 100
  );
  return this.save();
};

module.exports = mongoose.model('Student', studentSchema);

