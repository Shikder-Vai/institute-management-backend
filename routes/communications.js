const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/communicationController");
const { protect, authorize } = require("../middleware/auth");
const { validateNotice, validateMessage, validateMessageGroup } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// ============ NOTICE ROUTES ============

// @route   GET /api/communications/notices
// @desc    Get all notices with pagination and filters
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/notices", getNotices);

// @route   POST /api/communications/notices
// @desc    Create new notice
// @access  Private (Admin, Teacher)
router.post("/notices", authorize("admin", "teacher"), validateNotice, createNotice);

// @route   GET /api/communications/notices/for-me
// @desc    Get notices for current user
// @access  Private (All authenticated users)
router.get("/notices/for-me", getNoticesForUser);

// @route   GET /api/communications/notices/:id
// @desc    Get single notice by ID
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/notices/:id", getNotice);

// @route   PUT /api/communications/notices/:id
// @desc    Update notice
// @access  Private (Admin, Teacher)
router.put("/notices/:id", authorize("admin", "teacher"), validateNotice, updateNotice);

// @route   DELETE /api/communications/notices/:id
// @desc    Delete/Archive notice
// @access  Private (Admin, Teacher)
router.delete("/notices/:id", authorize("admin", "teacher"), deleteNotice);

// @route   PUT /api/communications/notices/:id/publish
// @desc    Publish notice
// @access  Private (Admin, Teacher)
router.put("/notices/:id/publish", authorize("admin", "teacher"), publishNotice);

// @route   POST /api/communications/notices/:id/acknowledge
// @desc    Acknowledge notice
// @access  Private (All authenticated users)
router.post("/notices/:id/acknowledge", acknowledgeNotice);

// ============ MESSAGE ROUTES ============

// @route   GET /api/communications/messages
// @desc    Get all messages for user with pagination and filters
// @access  Private (All authenticated users)
router.get("/messages", getMessages);

// @route   POST /api/communications/messages
// @desc    Send new message
// @access  Private (All authenticated users)
router.post("/messages", validateMessage, sendMessage);

// @route   GET /api/communications/messages/unread
// @desc    Get unread messages for user
// @access  Private (All authenticated users)
router.get("/messages/unread", getUnreadMessages);

// @route   GET /api/communications/messages/conversation/:userId
// @desc    Get conversation between current user and specified user
// @access  Private (All authenticated users)
router.get("/messages/conversation/:userId", getConversation);

// @route   GET /api/communications/messages/:id
// @desc    Get single message by ID
// @access  Private (Sender or Recipient)
router.get("/messages/:id", getMessage);

// @route   POST /api/communications/messages/:id/react
// @desc    Add reaction to message
// @access  Private (All authenticated users)
router.post("/messages/:id/react", addReactionToMessage);

// ============ MESSAGE GROUP ROUTES ============

// @route   GET /api/communications/groups
// @desc    Get all message groups for user
// @access  Private (All authenticated users)
router.get("/groups", getMessageGroups);

// @route   POST /api/communications/groups
// @desc    Create new message group
// @access  Private (Admin, Teacher)
router.post("/groups", authorize("admin", "teacher"), validateMessageGroup, createMessageGroup);

// @route   POST /api/communications/groups/:id/add-member
// @desc    Add member to group
// @access  Private (Group Admin)
router.post("/groups/:id/add-member", addMemberToGroup);

// @route   POST /api/communications/groups/:id/remove-member
// @desc    Remove member from group
// @access  Private (Group Admin)
router.post("/groups/:id/remove-member", removeMemberFromGroup);

module.exports = router;

