const express = require("express");
const router = express.Router();
const {
  getFeeStructures,
  getFeeStructure,
  createFeeStructure,
  updateFeeStructure,
  deleteFeeStructure,
  getFeeStructuresByClass,
  getFeePayments,
  getFeePayment,
  createFeePayment,
  addPaymentToInvoice,
  sendPaymentReminder,
  getOverduePayments,
  getCollectionReport,
  getStudentFeePayments,
} = require("../controllers/feeController");
const { protect, authorize } = require("../middleware/auth");
const { validateFeeStructure, validateFeePayment } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// ============ FEE STRUCTURE ROUTES ============

// @route   GET /api/fees
// @desc    Get all fee structures with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/", authorize("admin", "teacher"), getFeeStructures);

// @route   POST /api/fees
// @desc    Create new fee structure
// @access  Private (Admin)
router.post("/", authorize("admin"), validateFeeStructure, createFeeStructure);

// @route   GET /api/fees/class/:className/:section
// @desc    Get fee structures by class and section
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/class/:className/:section", getFeeStructuresByClass);

// @route   GET /api/fees/:id
// @desc    Get single fee structure by ID
// @access  Private (Admin, Teacher, Student, Parent)
router.get("/:id", getFeeStructure);

// @route   PUT /api/fees/:id
// @desc    Update fee structure
// @access  Private (Admin)
router.put("/:id", authorize("admin"), validateFeeStructure, updateFeeStructure);

// @route   DELETE /api/fees/:id
// @desc    Delete/Archive fee structure
// @access  Private (Admin)
router.delete("/:id", authorize("admin"), deleteFeeStructure);

// ============ FEE PAYMENT ROUTES ============

// @route   GET /api/fees/payments
// @desc    Get all fee payments with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/payments", authorize("admin", "teacher"), getFeePayments);

// @route   POST /api/fees/payments
// @desc    Create new fee payment/invoice
// @access  Private (Admin)
router.post("/payments", authorize("admin"), validateFeePayment, createFeePayment);

// @route   GET /api/fees/payments/overdue
// @desc    Get overdue payments
// @access  Private (Admin)
router.get("/payments/overdue", authorize("admin"), getOverduePayments);

// @route   GET /api/fees/payments/student/:studentId
// @desc    Get fee payments for specific student
// @access  Private (Admin, Teacher, Student-self, Parent)
router.get("/payments/student/:studentId", getStudentFeePayments);

// @route   GET /api/fees/payments/:id
// @desc    Get single fee payment by ID
// @access  Private (Admin, Teacher, Student-self, Parent)
router.get("/payments/:id", getFeePayment);

// @route   POST /api/fees/payments/:id/add-payment
// @desc    Add payment to fee invoice
// @access  Private (Admin)
router.post("/payments/:id/add-payment", authorize("admin"), addPaymentToInvoice);

// @route   POST /api/fees/payments/:id/send-reminder
// @desc    Send payment reminder
// @access  Private (Admin)
router.post("/payments/:id/send-reminder", authorize("admin"), sendPaymentReminder);

// ============ REPORTS ROUTES ============

// @route   GET /api/fees/reports/collection
// @desc    Get collection report
// @access  Private (Admin)
router.get("/reports/collection", authorize("admin"), getCollectionReport);

module.exports = router;

