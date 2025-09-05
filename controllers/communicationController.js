const { Notice, Message, MessageGroup } = require("../models/Communication");
const { validationResult } = require("express-validator");

// ============ NOTICE CONTROLLERS ============

// @desc    Get all notices
// @route   GET /api/communications/notices
// @access  Private (Admin, Teacher, Student, Parent)
const getNotices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, category, priority, status } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { title: new RegExp(search, "i") },
        { content: new RegExp(search, "i") },
      ];
    }

    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (status) filter.status = status;

    const notices = await Notice.find(filter)
      .populate("createdBy", "firstName lastName")
      .sort({ isPinned: -1, publishDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Notice.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        notices,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get notices error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching notices",
    });
  }
};

// @desc    Get single notice
// @route   GET /api/communications/notices/:id
// @access  Private (Admin, Teacher, Student, Parent)
const getNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id)
      .populate("createdBy", "firstName lastName")
      .populate("publishedBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName")
      .populate("readBy.user", "firstName lastName")
      .populate("comments.user", "firstName lastName");

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    // Mark as read by current user
    await notice.markAsRead(req.user._id);

    res.status(200).json({
      success: true,
      data: { notice },
    });
  } catch (error) {
    console.error("Get notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching notice",
    });
  }
};

// @desc    Create new notice
// @route   POST /api/communications/notices
// @access  Private (Admin, Teacher)
const createNotice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const noticeData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const notice = await Notice.create(noticeData);

    res.status(201).json({
      success: true,
      message: "Notice created successfully",
      data: { notice },
    });
  } catch (error) {
    console.error("Create notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating notice",
    });
  }
};

// @desc    Update notice
// @route   PUT /api/communications/notices/:id
// @access  Private (Admin, Teacher)
const updateNotice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    // Store previous version
    if (req.body.content && req.body.content !== notice.content) {
      notice.previousVersions.push({
        version: notice.version,
        content: notice.content,
        modifiedAt: new Date(),
        modifiedBy: req.user._id,
      });
      notice.version += 1;
    }

    req.body.lastModifiedBy = req.user._id;

    const updatedNotice = await Notice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Notice updated successfully",
      data: { notice: updatedNotice },
    });
  } catch (error) {
    console.error("Update notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating notice",
    });
  }
};

// @desc    Delete notice
// @route   DELETE /api/communications/notices/:id
// @access  Private (Admin, Teacher)
const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    // Soft delete - change status to archived
    notice.status = "archived";
    notice.lastModifiedBy = req.user._id;
    await notice.save();

    res.status(200).json({
      success: true,
      message: "Notice archived successfully",
    });
  } catch (error) {
    console.error("Delete notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting notice",
    });
  }
};

// @desc    Publish notice
// @route   PUT /api/communications/notices/:id/publish
// @access  Private (Admin, Teacher)
const publishNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    await notice.publish(req.user._id);

    res.status(200).json({
      success: true,
      message: "Notice published successfully",
      data: { notice },
    });
  } catch (error) {
    console.error("Publish notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while publishing notice",
    });
  }
};

// @desc    Acknowledge notice
// @route   POST /api/communications/notices/:id/acknowledge
// @access  Private (All authenticated users)
const acknowledgeNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    await notice.acknowledge(req.user._id);

    res.status(200).json({
      success: true,
      message: "Notice acknowledged successfully",
    });
  } catch (error) {
    console.error("Acknowledge notice error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while acknowledging notice",
    });
  }
};

// @desc    Get notices for user
// @route   GET /api/communications/notices/for-me
// @access  Private (All authenticated users)
const getNoticesForUser = async (req, res) => {
  try {
    const { role, class: userClass, section: userSection } = req.user;

    const notices = await Notice.findForUser(req.user._id, role, userClass, userSection);

    res.status(200).json({
      success: true,
      data: { notices },
    });
  } catch (error) {
    console.error("Get notices for user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching notices for user",
    });
  }
};

// ============ MESSAGE CONTROLLERS ============

// @desc    Get all messages for user
// @route   GET /api/communications/messages
// @access  Private (All authenticated users)
const getMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { messageType, status } = req.query;

    let filter = {
      $or: [
        { sender: req.user._id },
        { "recipients.user": req.user._id },
      ],
    };

    if (messageType) filter.messageType = messageType;
    if (status) filter.status = status;

    const messages = await Message.find(filter)
      .populate("sender", "firstName lastName")
      .populate("recipients.user", "firstName lastName")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        messages,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching messages",
    });
  }
};

// @desc    Get single message
// @route   GET /api/communications/messages/:id
// @access  Private (Sender or Recipient)
const getMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate("sender", "firstName lastName")
      .populate("recipients.user", "firstName lastName")
      .populate("groupId", "groupName")
      .populate("parentMessage", "subject content")
      .populate("reactions.user", "firstName lastName");

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Mark as read by current user
    await message.markAsRead(req.user._id);

    res.status(200).json({
      success: true,
      data: { message },
    });
  } catch (error) {
    console.error("Get message error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching message",
    });
  }
};

// @desc    Send new message
// @route   POST /api/communications/messages
// @access  Private (All authenticated users)
const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const messageData = {
      ...req.body,
      sender: req.user._id,
      status: "sent",
      sentAt: new Date(),
    };

    const message = await Message.create(messageData);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: { message },
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while sending message",
    });
  }
};

// @desc    Get conversation between two users
// @route   GET /api/communications/messages/conversation/:userId
// @access  Private (All authenticated users)
const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.findConversation(req.user._id, userId);

    res.status(200).json({
      success: true,
      data: { messages },
    });
  } catch (error) {
    console.error("Get conversation error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching conversation",
    });
  }
};

// @desc    Get unread messages for user
// @route   GET /api/communications/messages/unread
// @access  Private (All authenticated users)
const getUnreadMessages = async (req, res) => {
  try {
    const messages = await Message.findUnreadForUser(req.user._id);

    res.status(200).json({
      success: true,
      data: { messages },
    });
  } catch (error) {
    console.error("Get unread messages error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching unread messages",
    });
  }
};

// @desc    Add reaction to message
// @route   POST /api/communications/messages/:id/react
// @access  Private (All authenticated users)
const addReactionToMessage = async (req, res) => {
  try {
    const { reaction } = req.body;

    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    await message.addReaction(req.user._id, reaction);

    res.status(200).json({
      success: true,
      message: "Reaction added successfully",
      data: { reactions: message.reactions },
    });
  } catch (error) {
    console.error("Add reaction error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding reaction",
    });
  }
};

// ============ MESSAGE GROUP CONTROLLERS ============

// @desc    Get all message groups for user
// @route   GET /api/communications/groups
// @access  Private (All authenticated users)
const getMessageGroups = async (req, res) => {
  try {
    const groups = await MessageGroup.find({
      "members.user": req.user._id,
      "members.isActive": true,
      status: "active",
    })
      .populate("members.user", "firstName lastName")
      .populate("createdBy", "firstName lastName")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: { groups },
    });
  } catch (error) {
    console.error("Get message groups error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching message groups",
    });
  }
};

// @desc    Create new message group
// @route   POST /api/communications/groups
// @access  Private (Admin, Teacher)
const createMessageGroup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const groupData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    // Add creator as admin member
    if (!groupData.members) {
      groupData.members = [];
    }
    groupData.members.push({
      user: req.user._id,
      role: "admin",
      joinedAt: new Date(),
    });

    const group = await MessageGroup.create(groupData);

    res.status(201).json({
      success: true,
      message: "Message group created successfully",
      data: { group },
    });
  } catch (error) {
    console.error("Create message group error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating message group",
    });
  }
};

// @desc    Add member to group
// @route   POST /api/communications/groups/:id/add-member
// @access  Private (Group Admin)
const addMemberToGroup = async (req, res) => {
  try {
    const { userId, role } = req.body;

    const group = await MessageGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Message group not found",
      });
    }

    await group.addMember(userId, role);

    res.status(200).json({
      success: true,
      message: "Member added to group successfully",
      data: { members: group.members },
    });
  } catch (error) {
    console.error("Add member to group error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding member to group",
    });
  }
};

// @desc    Remove member from group
// @route   POST /api/communications/groups/:id/remove-member
// @access  Private (Group Admin)
const removeMemberFromGroup = async (req, res) => {
  try {
    const { userId } = req.body;

    const group = await MessageGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Message group not found",
      });
    }

    await group.removeMember(userId);

    res.status(200).json({
      success: true,
      message: "Member removed from group successfully",
    });
  } catch (error) {
    console.error("Remove member from group error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while removing member from group",
    });
  }
};

module.exports = {
  // Notice controllers
  getNotices,
  getNotice,
  createNotice,
  updateNotice,
  deleteNotice,
  publishNotice,
  acknowledgeNotice,
  getNoticesForUser,
  
  // Message controllers
  getMessages,
  getMessage,
  sendMessage,
  getConversation,
  getUnreadMessages,
  addReactionToMessage,
  
  // Message Group controllers
  getMessageGroups,
  createMessageGroup,
  addMemberToGroup,
  removeMemberFromGroup,
};

