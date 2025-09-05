const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
  // Basic Information
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  
  // Children Information
  children: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    relationship: {
      type: String,
      enum: ['father', 'mother', 'guardian', 'other'],
      required: true
    },
    isPrimaryGuardian: {
      type: Boolean,
      default: false
    }
  }],
  
  // Personal Information
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
    default: 'married'
  },
  nationality: {
    type: String,
    default: 'Indian'
  },
  religion: String,
  
  // Professional Information
  occupation: {
    type: String,
    required: [true, 'Occupation is required']
  },
  employer: String,
  workAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  workPhone: {
    type: String,
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  designation: String,
  annualIncome: {
    type: Number,
    min: 0
  },
  
  // Spouse Information (if applicable)
  spouse: {
    name: String,
    phone: {
      type: String,
      match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    occupation: String,
    employer: String
  },
  
  // Emergency Contacts (other than self)
  emergencyContacts: [{
    name: {
      type: String,
      required: true
    },
    relationship: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true,
      match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' }
    },
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  
  // Communication Preferences
  communicationPreferences: {
    preferredMethod: {
      type: String,
      enum: ['email', 'sms', 'phone', 'app'],
      default: 'email'
    },
    receiveNotifications: {
      attendance: { type: Boolean, default: true },
      grades: { type: Boolean, default: true },
      events: { type: Boolean, default: true },
      fees: { type: Boolean, default: true },
      disciplinary: { type: Boolean, default: true },
      general: { type: Boolean, default: true }
    },
    language: {
      type: String,
      default: 'English'
    }
  },
  
  // Meeting and Interaction History
  meetings: [{
    date: {
      type: Date,
      required: true
    },
    type: {
      type: String,
      enum: ['parent-teacher', 'disciplinary', 'academic', 'general'],
      required: true
    },
    attendees: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    agenda: String,
    minutes: String,
    followUpRequired: {
      type: Boolean,
      default: false
    },
    followUpDate: Date,
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled'
    }
  }],
  
  // Feedback and Complaints
  feedback: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['complaint', 'suggestion', 'appreciation', 'inquiry'],
      required: true
    },
    category: {
      type: String,
      enum: ['academic', 'infrastructure', 'transport', 'food', 'staff', 'administration', 'other'],
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'resolved', 'closed'],
      default: 'open'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolution: String,
    resolvedDate: Date
  }],
  
  // Volunteer Activities
  volunteerActivities: [{
    activity: {
      type: String,
      required: true
    },
    role: String,
    startDate: Date,
    endDate: Date,
    hoursContributed: {
      type: Number,
      default: 0
    },
    description: String,
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active'
    }
  }],
  
  // Financial Information
  feePayments: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    amount: {
      type: Number,
      required: true
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'cheque', 'online', 'card', 'bank_transfer'],
      required: true
    },
    transactionId: String,
    receiptNumber: String,
    feeType: {
      type: String,
      enum: ['tuition', 'transport', 'hostel', 'exam', 'library', 'sports', 'other'],
      required: true
    },
    academicYear: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed'
    }
  }],
  
  // Permissions and Authorizations
  permissions: {
    pickupAuthorized: [{
      name: {
        type: String,
        required: true
      },
      relationship: String,
      phone: {
        type: String,
        required: true
      },
      idProof: String,
      photoUrl: String,
      isActive: {
        type: Boolean,
        default: true
      }
    }],
    medicalConsent: {
      type: Boolean,
      default: false
    },
    photographyConsent: {
      type: Boolean,
      default: false
    },
    fieldTripConsent: {
      type: Boolean,
      default: false
    }
  },
  
  // Status and Flags
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDate: Date,
  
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
      enum: ['general', 'behavioral', 'academic', 'financial'],
      default: 'general'
    },
    isPrivate: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
parentSchema.index({ user: 1 });
parentSchema.index({ 'children.student': 1 });
parentSchema.index({ status: 1 });
parentSchema.index({ occupation: 1 });

// Virtual for total children
parentSchema.virtual('totalChildren').get(function() {
  return this.children ? this.children.length : 0;
});

// Virtual for primary children (where this parent is primary guardian)
parentSchema.virtual('primaryChildren').get(function() {
  return this.children ? this.children.filter(child => child.isPrimaryGuardian) : [];
});

// Virtual for total volunteer hours
parentSchema.virtual('totalVolunteerHours').get(function() {
  return this.volunteerActivities.reduce((total, activity) => total + (activity.hoursContributed || 0), 0);
});

// Static method to find parents by student
parentSchema.statics.findByStudent = function(studentId) {
  return this.find({ 
    'children.student': studentId,
    status: 'active'
  }).populate('user', 'firstName lastName email phone profileImage');
};

// Static method to search parents
parentSchema.statics.searchParents = function(searchTerm) {
  return this.find({
    $or: [
      { occupation: new RegExp(searchTerm, 'i') },
      { employer: new RegExp(searchTerm, 'i') }
    ],
    status: 'active'
  }).populate('user', 'firstName lastName email phone')
    .populate('children.student', 'studentId class section');
};

// Method to add child
parentSchema.methods.addChild = function(studentId, relationship, isPrimary = false) {
  // Check if child already exists
  const existingChild = this.children.find(
    child => child.student.toString() === studentId.toString()
  );
  
  if (!existingChild) {
    this.children.push({
      student: studentId,
      relationship,
      isPrimaryGuardian: isPrimary
    });
  }
  
  return this.save();
};

// Method to add remark
parentSchema.methods.addRemark = function(remark, addedBy, type = 'general', isPrivate = false) {
  this.remarks.push({
    remark,
    addedBy,
    type,
    isPrivate,
    date: new Date()
  });
  return this.save();
};

// Method to record fee payment
parentSchema.methods.recordFeePayment = function(paymentData) {
  this.feePayments.push({
    ...paymentData,
    paymentDate: new Date()
  });
  return this.save();
};

// Method to submit feedback
parentSchema.methods.submitFeedback = function(feedbackData) {
  this.feedback.push({
    ...feedbackData,
    date: new Date()
  });
  return this.save();
};

// Method to schedule meeting
parentSchema.methods.scheduleMeeting = function(meetingData) {
  this.meetings.push({
    ...meetingData,
    status: 'scheduled'
  });
  return this.save();
};

module.exports = mongoose.model('Parent', parentSchema);

