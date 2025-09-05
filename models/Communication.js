const mongoose = require('mongoose');

// Notice/Announcement Schema
const noticeSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  noticeNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  
  // Classification
  category: {
    type: String,
    enum: ['general', 'academic', 'examination', 'admission', 'fee', 'event', 'holiday', 'emergency', 'sports', 'cultural', 'transport', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  type: {
    type: String,
    enum: ['notice', 'announcement', 'circular', 'memo', 'alert'],
    default: 'notice'
  },
  
  // Target Audience
  targetAudience: {
    roles: [{
      type: String,
      enum: ['admin', 'teacher', 'student', 'parent', 'all'],
      required: true
    }],
    specificClasses: [{
      className: String,
      section: String
    }],
    specificUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    departments: [{
      type: String,
      enum: ['Mathematics', 'Science', 'English', 'Hindi', 'Social Studies', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Physical Education', 'Arts', 'Music', 'Library', 'Administration', 'All']
    }]
  },
  
  // Scheduling
  publishDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  isScheduled: {
    type: Boolean,
    default: false
  },
  scheduledFor: Date,
  
  // Attachments
  attachments: [{
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Status and Visibility
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'expired'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  
  // Delivery Channels
  deliveryChannels: {
    website: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    },
    sms: {
      type: Boolean,
      default: false
    },
    push: {
      type: Boolean,
      default: true
    },
    whatsapp: {
      type: Boolean,
      default: false
    }
  },
  
  // Read Receipts and Acknowledgments
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    readAt: {
      type: Date,
      default: Date.now
    },
    acknowledged: {
      type: Boolean,
      default: false
    },
    acknowledgedAt: Date
  }],
  requiresAcknowledgment: {
    type: Boolean,
    default: false
  },
  
  // Statistics
  statistics: {
    totalRecipients: {
      type: Number,
      default: 0
    },
    totalRead: {
      type: Number,
      default: 0
    },
    totalAcknowledged: {
      type: Number,
      default: 0
    },
    readPercentage: {
      type: Number,
      default: 0
    },
    acknowledgmentPercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Audit Trail
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Comments and Feedback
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
    isPublic: {
      type: Boolean,
      default: false
    }
  }],
  allowComments: {
    type: Boolean,
    default: false
  },
  
  // Version Control
  version: {
    type: Number,
    default: 1
  },
  previousVersions: [{
    version: Number,
    content: String,
    modifiedAt: Date,
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Message/Chat Schema
const messageSchema = new mongoose.Schema({
  // Basic Information
  subject: {
    type: String,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  messageType: {
    type: String,
    enum: ['direct', 'group', 'broadcast', 'system'],
    default: 'direct'
  },
  
  // Participants
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipients: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    deliveredAt: Date,
    readAt: Date,
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  
  // Group Information (for group messages)
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MessageGroup'
  },
  
  // Message Properties
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isImportant: {
    type: Boolean,
    default: false
  },
  requiresReply: {
    type: Boolean,
    default: false
  },
  replyDeadline: Date,
  
  // Attachments
  attachments: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Thread Information
  parentMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  threadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  isThreadStarter: {
    type: Boolean,
    default: false
  },
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'sent', 'delivered', 'read', 'archived', 'deleted'],
    default: 'draft'
  },
  sentAt: Date,
  
  // Delivery Channels
  deliveryChannels: {
    internal: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    },
    sms: {
      type: Boolean,
      default: false
    },
    whatsapp: {
      type: Boolean,
      default: false
    }
  },
  
  // Reactions and Responses
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reaction: {
      type: String,
      enum: ['like', 'love', 'laugh', 'angry', 'sad', 'wow']
    },
    reactedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Auto-delete settings
  autoDelete: {
    enabled: {
      type: Boolean,
      default: false
    },
    deleteAfterDays: {
      type: Number,
      min: 1,
      max: 365
    },
    deleteAfterRead: {
      type: Boolean,
      default: false
    }
  },
  
  // Scheduling
  isScheduled: {
    type: Boolean,
    default: false
  },
  scheduledFor: Date,
  
  // Audit Trail
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Message Group Schema (for group chats)
const messageGroupSchema = new mongoose.Schema({
  // Basic Information
  groupName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  groupType: {
    type: String,
    enum: ['class', 'department', 'staff', 'parent', 'custom'],
    required: true
  },
  
  // Group Settings
  isPrivate: {
    type: Boolean,
    default: false
  },
  allowMemberInvite: {
    type: Boolean,
    default: false
  },
  allowFileSharing: {
    type: Boolean,
    default: true
  },
  maxMembers: {
    type: Number,
    default: 100
  },
  
  // Members
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastSeen: Date
  }],
  
  // Group Avatar/Image
  avatar: {
    filename: String,
    path: String,
    uploadedAt: Date
  },
  
  // Statistics
  statistics: {
    totalMembers: {
      type: Number,
      default: 0
    },
    totalMessages: {
      type: Number,
      default: 0
    },
    activeMembers: {
      type: Number,
      default: 0
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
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
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for Notice Schema
noticeSchema.index({ noticeNumber: 1 });
noticeSchema.index({ category: 1, status: 1 });
noticeSchema.index({ publishDate: -1 });
noticeSchema.index({ expiryDate: 1 });
noticeSchema.index({ 'targetAudience.roles': 1 });
noticeSchema.index({ createdBy: 1 });

// Indexes for Message Schema
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ 'recipients.user': 1, createdAt: -1 });
messageSchema.index({ groupId: 1, createdAt: -1 });
messageSchema.index({ threadId: 1, createdAt: 1 });
messageSchema.index({ status: 1 });

// Indexes for MessageGroup Schema
messageGroupSchema.index({ 'members.user': 1 });
messageGroupSchema.index({ groupType: 1, status: 1 });
messageGroupSchema.index({ createdBy: 1 });

// Virtual fields for Notice Schema
noticeSchema.virtual('isActive').get(function() {
  const now = new Date();
  return this.status === 'published' && 
         this.publishDate <= now && 
         (!this.expiryDate || this.expiryDate > now);
});

noticeSchema.virtual('isExpired').get(function() {
  return this.expiryDate && this.expiryDate < new Date();
});

noticeSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiryDate) return null;
  const now = new Date();
  const diffTime = this.expiryDate - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual fields for Message Schema
messageSchema.virtual('isRead').get(function() {
  return this.recipients.every(recipient => recipient.isRead);
});

messageSchema.virtual('readCount').get(function() {
  return this.recipients.filter(recipient => recipient.isRead).length;
});

messageSchema.virtual('totalRecipients').get(function() {
  return this.recipients.length;
});

// Pre-save middleware for Notice Schema
noticeSchema.pre('save', async function(next) {
  if (this.isNew && !this.noticeNumber) {
    const year = new Date().getFullYear().toString().slice(-2);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await this.constructor.countDocuments({
      noticeNumber: { $regex: `^NOT${year}${month}` }
    });
    this.noticeNumber = `NOT${year}${month}${String(count + 1).padStart(3, '0')}`;
  }
  
  // Auto-expire if past expiry date
  if (this.expiryDate && this.expiryDate < new Date() && this.status === 'published') {
    this.status = 'expired';
  }
  
  // Calculate statistics
  if (this.readBy.length > 0) {
    this.statistics.totalRead = this.readBy.length;
    this.statistics.totalAcknowledged = this.readBy.filter(r => r.acknowledged).length;
    
    if (this.statistics.totalRecipients > 0) {
      this.statistics.readPercentage = Math.round((this.statistics.totalRead / this.statistics.totalRecipients) * 100);
      this.statistics.acknowledgmentPercentage = Math.round((this.statistics.totalAcknowledged / this.statistics.totalRecipients) * 100);
    }
  }
  
  next();
});

// Pre-save middleware for Message Schema
messageSchema.pre('save', function(next) {
  if (this.status === 'sent' && !this.sentAt) {
    this.sentAt = new Date();
  }
  
  // Set thread starter
  if (!this.parentMessage) {
    this.isThreadStarter = true;
    this.threadId = this._id;
  }
  
  next();
});

// Pre-save middleware for MessageGroup Schema
messageGroupSchema.pre('save', function(next) {
  this.statistics.totalMembers = this.members.length;
  this.statistics.activeMembers = this.members.filter(m => m.isActive).length;
  next();
});

// Instance methods for Notice Schema
noticeSchema.methods.publish = async function(publishedBy) {
  this.status = 'published';
  this.isPublished = true;
  this.publishedBy = publishedBy;
  this.publishDate = new Date();
  await this.save();
};

noticeSchema.methods.markAsRead = async function(userId) {
  const existingRead = this.readBy.find(r => r.user.toString() === userId.toString());
  
  if (!existingRead) {
    this.readBy.push({
      user: userId,
      readAt: new Date()
    });
    await this.save();
  }
};

noticeSchema.methods.acknowledge = async function(userId) {
  const readRecord = this.readBy.find(r => r.user.toString() === userId.toString());
  
  if (readRecord) {
    readRecord.acknowledged = true;
    readRecord.acknowledgedAt = new Date();
  } else {
    this.readBy.push({
      user: userId,
      readAt: new Date(),
      acknowledged: true,
      acknowledgedAt: new Date()
    });
  }
  
  await this.save();
};

// Instance methods for Message Schema
messageSchema.methods.markAsRead = async function(userId) {
  const recipient = this.recipients.find(r => r.user.toString() === userId.toString());
  
  if (recipient && !recipient.isRead) {
    recipient.isRead = true;
    recipient.readAt = new Date();
    await this.save();
  }
};

messageSchema.methods.addReaction = async function(userId, reaction) {
  const existingReaction = this.reactions.find(r => r.user.toString() === userId.toString());
  
  if (existingReaction) {
    existingReaction.reaction = reaction;
    existingReaction.reactedAt = new Date();
  } else {
    this.reactions.push({
      user: userId,
      reaction,
      reactedAt: new Date()
    });
  }
  
  await this.save();
};

// Instance methods for MessageGroup Schema
messageGroupSchema.methods.addMember = async function(userId, role = 'member') {
  const existingMember = this.members.find(m => m.user.toString() === userId.toString());
  
  if (existingMember) {
    if (!existingMember.isActive) {
      existingMember.isActive = true;
      existingMember.joinedAt = new Date();
    }
  } else {
    this.members.push({
      user: userId,
      role,
      joinedAt: new Date()
    });
  }
  
  await this.save();
};

messageGroupSchema.methods.removeMember = async function(userId) {
  const member = this.members.find(m => m.user.toString() === userId.toString());
  
  if (member) {
    member.isActive = false;
    await this.save();
  }
};

// Static methods for Notice Schema
noticeSchema.statics.findForUser = function(userId, userRole, userClass, userSection) {
  const query = {
    status: 'published',
    publishDate: { $lte: new Date() },
    $or: [
      { expiryDate: { $exists: false } },
      { expiryDate: { $gt: new Date() } }
    ]
  };
  
  // Filter by target audience
  const audienceQuery = {
    $or: [
      { 'targetAudience.roles': 'all' },
      { 'targetAudience.roles': userRole },
      { 'targetAudience.specificUsers': userId }
    ]
  };
  
  if (userClass && userSection) {
    audienceQuery.$or.push({
      'targetAudience.specificClasses': {
        $elemMatch: {
          className: userClass,
          section: userSection
        }
      }
    });
  }
  
  query.$and = [audienceQuery];
  
  return this.find(query).sort({ isPinned: -1, publishDate: -1 });
};

// Static methods for Message Schema
messageSchema.statics.findConversation = function(user1Id, user2Id) {
  return this.find({
    $or: [
      { sender: user1Id, 'recipients.user': user2Id },
      { sender: user2Id, 'recipients.user': user1Id }
    ],
    messageType: 'direct'
  }).sort({ createdAt: 1 });
};

messageSchema.statics.findUnreadForUser = function(userId) {
  return this.find({
    'recipients.user': userId,
    'recipients.isRead': false,
    status: 'sent'
  }).sort({ createdAt: -1 });
};

const Notice = mongoose.model('Notice', noticeSchema);
const Message = mongoose.model('Message', messageSchema);
const MessageGroup = mongoose.model('MessageGroup', messageGroupSchema);

module.exports = { Notice, Message, MessageGroup };

