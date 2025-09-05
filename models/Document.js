const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  // Basic Information
  documentName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  documentCode: {
    type: String,
    unique: true,
    sparse: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  
  // Document Classification
  documentType: {
    type: String,
    enum: [
      'academic_record', 'certificate', 'transcript', 'id_card', 'admit_card', 
      'result_card', 'character_certificate', 'transfer_certificate', 'bonafide_certificate',
      'fee_receipt', 'scholarship_document', 'medical_certificate', 'birth_certificate',
      'address_proof', 'income_certificate', 'caste_certificate', 'photo', 'signature',
      'application_form', 'admission_form', 'exam_form', 'library_card',
      'transport_pass', 'hostel_document', 'disciplinary_record', 'achievement_certificate',
      'participation_certificate', 'recommendation_letter', 'other'
    ],
    required: true
  },
  category: {
    type: String,
    enum: ['student', 'staff', 'academic', 'administrative', 'financial', 'legal', 'other'],
    required: true
  },
  subCategory: {
    type: String,
    maxlength: 50
  },
  
  // File Information
  file: {
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimetype: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    path: {
      type: String,
      required: true
    },
    extension: String,
    checksum: String, // For file integrity verification
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  
  // Associated Entities
  associatedWith: {
    entityType: {
      type: String,
      enum: ['student', 'teacher', 'course', 'exam', 'fee', 'application', 'general'],
      required: true
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'associatedWith.entityType'
    }
  },
  
  // Academic Information (if applicable)
  academicYear: {
    type: String,
    match: /^\d{4}-\d{4}$/
  },
  semester: {
    type: String,
    enum: ['1', '2', 'summer', 'annual']
  },
  class: String,
  section: String,
  
  // Document Properties
  isOfficial: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending'
  },
  isConfidential: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  
  // Validity and Expiration
  issueDate: Date,
  expiryDate: Date,
  validityPeriod: {
    value: Number,
    unit: {
      type: String,
      enum: ['days', 'months', 'years'],
      default: 'years'
    }
  },
  
  // Version Control
  version: {
    type: Number,
    default: 1
  },
  previousVersions: [{
    version: Number,
    filename: String,
    path: String,
    uploadedAt: Date,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changeReason: String
  }],
  
  // Access Control
  accessLevel: {
    type: String,
    enum: ['public', 'internal', 'restricted', 'confidential'],
    default: 'internal'
  },
  allowedRoles: [{
    type: String,
    enum: ['admin', 'teacher', 'student', 'parent', 'staff']
  }],
  allowedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Approval Workflow
  approvalStatus: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'rejected', 'revision_required'],
    default: 'draft'
  },
  approvalWorkflow: [{
    step: {
      type: Number,
      required: true
    },
    approverRole: {
      type: String,
      enum: ['admin', 'principal', 'vice_principal', 'head_teacher', 'teacher', 'clerk'],
      required: true
    },
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    comments: String,
    actionDate: Date
  }],
  
  // Digital Signature and Security
  digitalSignature: {
    isSigned: {
      type: Boolean,
      default: false
    },
    signedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    signedAt: Date,
    signatureHash: String,
    certificateInfo: String
  },
  
  // Metadata and Tags
  tags: [String],
  keywords: [String],
  metadata: {
    type: Map,
    of: String
  },
  
  // Document Templates (for generated documents)
  template: {
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DocumentTemplate'
    },
    templateData: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  
  // Sharing and Distribution
  shares: [{
    sharedWith: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sharedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sharedAt: {
      type: Date,
      default: Date.now
    },
    permissions: {
      canView: {
        type: Boolean,
        default: true
      },
      canDownload: {
        type: Boolean,
        default: false
      },
      canEdit: {
        type: Boolean,
        default: false
      },
      canShare: {
        type: Boolean,
        default: false
      }
    },
    expiresAt: Date,
    accessCount: {
      type: Number,
      default: 0
    },
    lastAccessedAt: Date
  }],
  
  // Download and Access Tracking
  accessLog: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      enum: ['view', 'download', 'edit', 'share', 'delete'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    ipAddress: String,
    userAgent: String
  }],
  
  // Statistics
  statistics: {
    totalViews: {
      type: Number,
      default: 0
    },
    totalDownloads: {
      type: Number,
      default: 0
    },
    totalShares: {
      type: Number,
      default: 0
    },
    lastViewedAt: Date,
    lastDownloadedAt: Date
  },
  
  // Status and Lifecycle
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted', 'expired', 'under_review'],
    default: 'active'
  },
  
  // Audit Trail
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Comments and Notes
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    comment: {
      type: String,
      required: true,
      maxlength: 1000
    },
    commentedAt: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: true
    }
  }],
  
  // Reminders and Notifications
  reminders: [{
    reminderType: {
      type: String,
      enum: ['expiry', 'renewal', 'verification', 'review'],
      required: true
    },
    reminderDate: {
      type: Date,
      required: true
    },
    message: String,
    isActive: {
      type: Boolean,
      default: true
    },
    notifyUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Document Template Schema (for generating standardized documents)
const documentTemplateSchema = new mongoose.Schema({
  // Basic Information
  templateName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  templateCode: {
    type: String,
    unique: true,
    required: true
  },
  description: {
    type: String,
    maxlength: 500
  },
  
  // Template Configuration
  documentType: {
    type: String,
    enum: [
      'certificate', 'transcript', 'id_card', 'admit_card', 'result_card',
      'character_certificate', 'transfer_certificate', 'bonafide_certificate',
      'fee_receipt', 'application_form', 'recommendation_letter', 'other'
    ],
    required: true
  },
  category: {
    type: String,
    enum: ['student', 'staff', 'academic', 'administrative', 'financial'],
    required: true
  },
  
  // Template Content
  template: {
    htmlContent: {
      type: String,
      required: true
    },
    cssStyles: String,
    headerContent: String,
    footerContent: String,
    watermark: String
  },
  
  // Template Variables/Fields
  templateFields: [{
    fieldName: {
      type: String,
      required: true
    },
    fieldLabel: {
      type: String,
      required: true
    },
    fieldType: {
      type: String,
      enum: ['text', 'number', 'date', 'boolean', 'image', 'table', 'list'],
      required: true
    },
    isRequired: {
      type: Boolean,
      default: false
    },
    defaultValue: String,
    validation: {
      pattern: String,
      minLength: Number,
      maxLength: Number,
      min: Number,
      max: Number
    },
    options: [String], // For dropdown/select fields
    placeholder: String,
    helpText: String
  }],
  
  // Layout and Formatting
  layout: {
    pageSize: {
      type: String,
      enum: ['A4', 'A3', 'Letter', 'Legal'],
      default: 'A4'
    },
    orientation: {
      type: String,
      enum: ['portrait', 'landscape'],
      default: 'portrait'
    },
    margins: {
      top: { type: Number, default: 20 },
      right: { type: Number, default: 20 },
      bottom: { type: Number, default: 20 },
      left: { type: Number, default: 20 }
    },
    backgroundColor: {
      type: String,
      default: '#ffffff'
    }
  },
  
  // Branding
  branding: {
    logo: {
      filename: String,
      path: String
    },
    instituteName: String,
    instituteAddress: String,
    contactInfo: String,
    website: String,
    colors: {
      primary: String,
      secondary: String,
      accent: String
    }
  },
  
  // Security and Signatures
  requiresSignature: {
    type: Boolean,
    default: false
  },
  signatureFields: [{
    fieldName: String,
    signatoryRole: String,
    signatoryName: String,
    position: {
      x: Number,
      y: Number
    }
  }],
  
  // Status and Permissions
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  allowedRoles: [{
    type: String,
    enum: ['admin', 'teacher', 'student', 'parent', 'staff']
  }],
  
  // Usage Statistics
  statistics: {
    totalUsage: {
      type: Number,
      default: 0
    },
    lastUsedAt: Date
  },
  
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

// Indexes for Document Schema
documentSchema.index({ documentCode: 1 });
documentSchema.index({ documentType: 1, category: 1 });
documentSchema.index({ 'associatedWith.entityType': 1, 'associatedWith.entityId': 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ status: 1 });
documentSchema.index({ tags: 1 });
documentSchema.index({ academicYear: 1, semester: 1 });
documentSchema.index({ expiryDate: 1 });

// Indexes for DocumentTemplate Schema
documentTemplateSchema.index({ templateCode: 1 });
documentTemplateSchema.index({ documentType: 1, category: 1 });
documentTemplateSchema.index({ status: 1 });

// Virtual fields for Document Schema
documentSchema.virtual('isExpired').get(function() {
  return this.expiryDate && this.expiryDate < new Date();
});

documentSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiryDate) return null;
  const now = new Date();
  const diffTime = this.expiryDate - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

documentSchema.virtual('fileSize').get(function() {
  const size = this.file.size;
  if (size < 1024) return size + ' B';
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
  if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB';
  return (size / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
});

documentSchema.virtual('isImage').get(function() {
  return this.file.mimetype.startsWith('image/');
});

documentSchema.virtual('isPDF').get(function() {
  return this.file.mimetype === 'application/pdf';
});

// Pre-save middleware for Document Schema
documentSchema.pre('save', async function(next) {
  if (this.isNew && !this.documentCode) {
    const year = new Date().getFullYear().toString().slice(-2);
    const typeCode = this.documentType.substring(0, 3).toUpperCase();
    const count = await this.constructor.countDocuments({
      documentCode: { $regex: `^DOC${year}${typeCode}` }
    });
    this.documentCode = `DOC${year}${typeCode}${String(count + 1).padStart(3, '0')}`;
  }
  
  // Set file extension
  if (this.file.originalName) {
    this.file.extension = this.file.originalName.split('.').pop().toLowerCase();
  }
  
  // Auto-expire if past expiry date
  if (this.expiryDate && this.expiryDate < new Date() && this.status === 'active') {
    this.status = 'expired';
  }
  
  // Set validity period expiry
  if (this.issueDate && this.validityPeriod && !this.expiryDate) {
    const issueDate = new Date(this.issueDate);
    const { value, unit } = this.validityPeriod;
    
    switch (unit) {
      case 'days':
        issueDate.setDate(issueDate.getDate() + value);
        break;
      case 'months':
        issueDate.setMonth(issueDate.getMonth() + value);
        break;
      case 'years':
        issueDate.setFullYear(issueDate.getFullYear() + value);
        break;
    }
    
    this.expiryDate = issueDate;
  }
  
  next();
});

// Instance methods for Document Schema
documentSchema.methods.logAccess = async function(userId, action, ipAddress, userAgent) {
  this.accessLog.push({
    user: userId,
    action,
    timestamp: new Date(),
    ipAddress,
    userAgent
  });
  
  // Update statistics
  switch (action) {
    case 'view':
      this.statistics.totalViews += 1;
      this.statistics.lastViewedAt = new Date();
      break;
    case 'download':
      this.statistics.totalDownloads += 1;
      this.statistics.lastDownloadedAt = new Date();
      break;
    case 'share':
      this.statistics.totalShares += 1;
      break;
  }
  
  await this.save();
};

documentSchema.methods.shareWith = async function(userId, sharedBy, permissions, expiresAt) {
  const existingShare = this.shares.find(s => s.sharedWith.toString() === userId.toString());
  
  if (existingShare) {
    existingShare.permissions = { ...existingShare.permissions, ...permissions };
    existingShare.expiresAt = expiresAt;
  } else {
    this.shares.push({
      sharedWith: userId,
      sharedBy,
      permissions,
      expiresAt,
      sharedAt: new Date()
    });
  }
  
  await this.save();
};

documentSchema.methods.verify = async function(verifiedBy, comments) {
  this.isVerified = true;
  this.verificationStatus = 'verified';
  this.verifiedBy = verifiedBy;
  this.verifiedAt = new Date();
  
  if (comments) {
    this.comments.push({
      user: verifiedBy,
      comment: comments,
      commentedAt: new Date(),
      isInternal: true
    });
  }
  
  await this.save();
};

documentSchema.methods.addReminder = async function(reminderType, reminderDate, message, notifyUsers) {
  this.reminders.push({
    reminderType,
    reminderDate,
    message,
    notifyUsers,
    isActive: true
  });
  
  await this.save();
};

// Static methods for Document Schema
documentSchema.statics.findByEntity = function(entityType, entityId) {
  return this.find({
    'associatedWith.entityType': entityType,
    'associatedWith.entityId': entityId,
    status: { $ne: 'deleted' }
  }).sort({ createdAt: -1 });
};

documentSchema.statics.findExpiring = function(days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() + days);
  
  return this.find({
    expiryDate: {
      $lte: cutoffDate,
      $gt: new Date()
    },
    status: 'active'
  }).populate('uploadedBy', 'firstName lastName email');
};

documentSchema.statics.findByUser = function(userId, accessType = 'all') {
  const query = {
    status: { $ne: 'deleted' }
  };
  
  switch (accessType) {
    case 'uploaded':
      query.uploadedBy = userId;
      break;
    case 'shared':
      query['shares.sharedWith'] = userId;
      break;
    case 'accessible':
      query.$or = [
        { uploadedBy: userId },
        { 'shares.sharedWith': userId },
        { allowedUsers: userId }
      ];
      break;
    default:
      query.$or = [
        { uploadedBy: userId },
        { 'shares.sharedWith': userId },
        { allowedUsers: userId }
      ];
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

// Instance methods for DocumentTemplate Schema
documentTemplateSchema.methods.generateDocument = async function(templateData, generatedBy) {
  // This would integrate with a document generation service
  // For now, we'll just increment usage statistics
  this.statistics.totalUsage += 1;
  this.statistics.lastUsedAt = new Date();
  await this.save();
  
  // Return the generated document data
  return {
    templateId: this._id,
    templateData,
    generatedBy,
    generatedAt: new Date()
  };
};

const Document = mongoose.model('Document', documentSchema);
const DocumentTemplate = mongoose.model('DocumentTemplate', documentTemplateSchema);

module.exports = { Document, DocumentTemplate };

