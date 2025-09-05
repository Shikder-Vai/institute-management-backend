const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  // Basic Information
  feeStructureName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  feeCode: {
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
    enum: ['1', '2', 'annual', 'all'],
    default: 'annual'
  },
  
  // Applicable Classes
  applicableClasses: [{
    className: {
      type: String,
      required: true
    },
    section: String, // Optional, if not specified applies to all sections
    isCompulsory: {
      type: Boolean,
      default: true
    }
  }],
  
  // Fee Structure
  feeComponents: [{
    componentName: {
      type: String,
      required: true,
      trim: true
    },
    componentCode: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      enum: ['tuition', 'admission', 'examination', 'library', 'laboratory', 'sports', 'transport', 'hostel', 'miscellaneous', 'development', 'security'],
      required: true
    },
    isOptional: {
      type: Boolean,
      default: false
    },
    description: String,
    taxable: {
      type: Boolean,
      default: false
    },
    taxPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  }],
  
  // Payment Schedule
  paymentSchedule: [{
    installmentNumber: {
      type: Number,
      required: true,
      min: 1
    },
    installmentName: {
      type: String,
      required: true
    },
    dueDate: {
      type: Date,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    components: [{
      componentCode: String,
      amount: Number
    }],
    lateFeeApplicable: {
      type: Boolean,
      default: true
    },
    lateFeeAmount: {
      type: Number,
      min: 0,
      default: 0
    },
    lateFeePercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    gracePeriodDays: {
      type: Number,
      min: 0,
      default: 0
    }
  }],
  
  // Discounts and Scholarships
  discounts: [{
    discountName: {
      type: String,
      required: true
    },
    discountCode: {
      type: String,
      required: true
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed_amount'],
      required: true
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0
    },
    applicableComponents: [String], // Component codes
    eligibilityCriteria: {
      type: String,
      enum: ['merit', 'need_based', 'sibling', 'staff_ward', 'sports', 'cultural', 'other'],
      required: true
    },
    maxDiscountAmount: Number,
    validFrom: Date,
    validTo: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  
  // Payment Methods
  paymentMethods: [{
    methodName: {
      type: String,
      enum: ['cash', 'cheque', 'dd', 'online_banking', 'card', 'upi', 'wallet'],
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    processingFee: {
      type: Number,
      min: 0,
      default: 0
    },
    processingFeePercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  }],
  
  // Refund Policy
  refundPolicy: {
    isRefundable: {
      type: Boolean,
      default: false
    },
    refundableComponents: [String], // Component codes
    refundPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    refundDeadline: Date,
    processingDays: {
      type: Number,
      min: 1,
      default: 30
    },
    deductionAmount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  
  // Status and Configuration
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  autoGenerateInvoices: {
    type: Boolean,
    default: true
  },
  sendReminders: {
    type: Boolean,
    default: true
  },
  reminderDays: [{
    type: Number,
    min: 1
  }], // Days before due date to send reminders
  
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
  
  // Statistics
  statistics: {
    totalStudentsApplicable: {
      type: Number,
      default: 0
    },
    totalInvoicesGenerated: {
      type: Number,
      default: 0
    },
    totalAmountExpected: {
      type: Number,
      default: 0
    },
    totalAmountCollected: {
      type: Number,
      default: 0
    },
    totalAmountPending: {
      type: Number,
      default: 0
    },
    collectionPercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Notifications
  notifications: [{
    type: {
      type: String,
      enum: ['fee_structure_published', 'payment_reminder', 'payment_overdue', 'payment_received']
    },
    message: String,
    sentTo: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    sentAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Remarks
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
      enum: ['general', 'issue', 'improvement', 'policy_change'],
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

// Fee Payment Schema (Individual student payments)
const feePaymentSchema = new mongoose.Schema({
  // Student Information
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  feeStructure: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Fee',
    required: true
  },
  
  // Invoice Information
  invoiceNumber: {
    type: String,
    unique: true,
    required: true
  },
  invoiceDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  
  // Payment Details
  installmentNumber: {
    type: Number,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  discountAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  lateFeeAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  taxAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  netAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paidAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  balanceAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  
  // Component-wise Breakdown
  componentBreakdown: [{
    componentCode: {
      type: String,
      required: true
    },
    componentName: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    discountAmount: {
      type: Number,
      min: 0,
      default: 0
    },
    taxAmount: {
      type: Number,
      min: 0,
      default: 0
    },
    netAmount: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  
  // Applied Discounts
  appliedDiscounts: [{
    discountCode: String,
    discountName: String,
    discountType: String,
    discountValue: Number,
    discountAmount: Number,
    appliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Payment Transactions
  payments: [{
    transactionId: {
      type: String,
      required: true
    },
    paymentDate: {
      type: Date,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'cheque', 'dd', 'online_banking', 'card', 'upi', 'wallet'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    processingFee: {
      type: Number,
      min: 0,
      default: 0
    },
    referenceNumber: String,
    bankName: String,
    chequeNumber: String,
    chequeDate: Date,
    status: {
      type: String,
      enum: ['pending', 'success', 'failed', 'cancelled'],
      default: 'pending'
    },
    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    remarks: String
  }],
  
  // Status
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'overdue', 'cancelled'],
    default: 'pending'
  },
  isOverdue: {
    type: Boolean,
    default: false
  },
  overdueBy: {
    type: Number,
    default: 0 // Days overdue
  },
  
  // Reminders
  reminders: [{
    reminderDate: {
      type: Date,
      required: true
    },
    reminderType: {
      type: String,
      enum: ['email', 'sms', 'notification', 'call'],
      required: true
    },
    message: String,
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed'],
      default: 'sent'
    }
  }],
  
  // Audit Trail
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Remarks
  remarks: [{
    text: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for Fee Schema
feeSchema.index({ feeCode: 1 });
feeSchema.index({ academicYear: 1, semester: 1 });
feeSchema.index({ status: 1 });
feeSchema.index({ createdBy: 1 });

// Indexes for FeePayment Schema
feePaymentSchema.index({ invoiceNumber: 1 });
feePaymentSchema.index({ student: 1, feeStructure: 1 });
feePaymentSchema.index({ paymentStatus: 1 });
feePaymentSchema.index({ dueDate: 1 });
feePaymentSchema.index({ isOverdue: 1 });

// Virtual fields for Fee Schema
feeSchema.virtual('totalAmount').get(function() {
  return this.feeComponents.reduce((total, component) => total + component.amount, 0);
});

feeSchema.virtual('totalTaxAmount').get(function() {
  return this.feeComponents.reduce((total, component) => {
    if (component.taxable) {
      return total + (component.amount * component.taxPercentage / 100);
    }
    return total;
  }, 0);
});

feeSchema.virtual('netAmount').get(function() {
  return this.totalAmount + this.totalTaxAmount;
});

// Virtual fields for FeePayment Schema
feePaymentSchema.virtual('isFullyPaid').get(function() {
  return this.paidAmount >= this.netAmount;
});

feePaymentSchema.virtual('paymentPercentage').get(function() {
  if (this.netAmount === 0) return 0;
  return Math.round((this.paidAmount / this.netAmount) * 100);
});

// Pre-save middleware for Fee Schema
feeSchema.pre('save', async function(next) {
  if (this.isNew && !this.feeCode) {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await this.constructor.countDocuments({
      feeCode: { $regex: `^FEE${year}` }
    });
    this.feeCode = `FEE${year}${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

// Pre-save middleware for FeePayment Schema
feePaymentSchema.pre('save', async function(next) {
  if (this.isNew && !this.invoiceNumber) {
    const year = new Date().getFullYear().toString().slice(-2);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await this.constructor.countDocuments({
      invoiceNumber: { $regex: `^INV${year}${month}` }
    });
    this.invoiceNumber = `INV${year}${month}${String(count + 1).padStart(4, '0')}`;
  }
  
  // Calculate balance amount
  this.balanceAmount = this.netAmount - this.paidAmount;
  
  // Update payment status
  if (this.paidAmount === 0) {
    this.paymentStatus = 'pending';
  } else if (this.paidAmount >= this.netAmount) {
    this.paymentStatus = 'paid';
  } else {
    this.paymentStatus = 'partial';
  }
  
  // Check if overdue
  const today = new Date();
  if (this.dueDate < today && this.paymentStatus !== 'paid') {
    this.isOverdue = true;
    this.overdueBy = Math.ceil((today - this.dueDate) / (1000 * 60 * 60 * 24));
    if (this.paymentStatus === 'pending') {
      this.paymentStatus = 'overdue';
    }
  }
  
  next();
});

// Instance methods for Fee Schema
feeSchema.methods.calculateTotalAmount = function() {
  return this.feeComponents.reduce((total, component) => {
    let amount = component.amount;
    if (component.taxable) {
      amount += (amount * component.taxPercentage / 100);
    }
    return total + amount;
  }, 0);
};

feeSchema.methods.applyDiscount = function(discountCode, studentId) {
  const discount = this.discounts.find(d => d.discountCode === discountCode && d.isActive);
  if (!discount) {
    throw new Error('Invalid or inactive discount code');
  }
  
  // Check validity dates
  const today = new Date();
  if (discount.validFrom && discount.validFrom > today) {
    throw new Error('Discount is not yet valid');
  }
  if (discount.validTo && discount.validTo < today) {
    throw new Error('Discount has expired');
  }
  
  return discount;
};

// Instance methods for FeePayment Schema
feePaymentSchema.methods.addPayment = async function(paymentData) {
  this.payments.push({
    ...paymentData,
    transactionId: paymentData.transactionId || `TXN${Date.now()}`,
    paymentDate: paymentData.paymentDate || new Date()
  });
  
  // Update paid amount
  const successfulPayments = this.payments.filter(p => p.status === 'success');
  this.paidAmount = successfulPayments.reduce((total, payment) => total + payment.amount, 0);
  
  await this.save();
};

feePaymentSchema.methods.sendReminder = async function(reminderType, message) {
  this.reminders.push({
    reminderDate: new Date(),
    reminderType,
    message,
    sentAt: new Date()
  });
  
  await this.save();
};

// Static methods for Fee Schema
feeSchema.statics.findByClass = function(className, section, academicYear) {
  const query = {
    'applicableClasses.className': className,
    status: 'active'
  };
  
  if (section) {
    query.$or = [
      { 'applicableClasses.section': section },
      { 'applicableClasses.section': { $exists: false } }
    ];
  }
  
  if (academicYear) {
    query.academicYear = academicYear;
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

// Static methods for FeePayment Schema
feePaymentSchema.statics.findOverdue = function(days = 0) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return this.find({
    dueDate: { $lt: cutoffDate },
    paymentStatus: { $in: ['pending', 'partial', 'overdue'] }
  }).populate('student', 'studentId user rollNumber')
    .populate('student.user', 'firstName lastName email phone')
    .populate('feeStructure', 'feeStructureName feeCode');
};

feePaymentSchema.statics.getCollectionReport = function(startDate, endDate, className, section) {
  const matchQuery = {
    'payments.paymentDate': {
      $gte: startDate,
      $lte: endDate
    },
    'payments.status': 'success'
  };
  
  if (className) {
    // This would need to be joined with student data
    matchQuery['student.class'] = className;
  }
  
  return this.aggregate([
    { $match: matchQuery },
    { $unwind: '$payments' },
    {
      $match: {
        'payments.paymentDate': {
          $gte: startDate,
          $lte: endDate
        },
        'payments.status': 'success'
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$payments.paymentDate' } },
          method: '$payments.paymentMethod'
        },
        totalAmount: { $sum: '$payments.amount' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.date': 1, '_id.method': 1 }
    }
  ]);
};

const Fee = mongoose.model('Fee', feeSchema);
const FeePayment = mongoose.model('FeePayment', feePaymentSchema);

module.exports = { Fee, FeePayment };

