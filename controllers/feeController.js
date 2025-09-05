const { Fee, FeePayment } = require("../models/Fee");
const { validationResult } = require("express-validator");

// @desc    Get all fee structures
// @route   GET /api/fees
// @access  Private (Admin, Teacher)
const getFeeStructures = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, academicYear, semester, status } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { feeStructureName: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    }

    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (status) filter.status = status;

    const feeStructures = await Fee.find(filter)
      .populate("createdBy", "firstName lastName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Fee.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        feeStructures,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get fee structures error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching fee structures",
    });
  }
};

// @desc    Get single fee structure
// @route   GET /api/fees/:id
// @access  Private (Admin, Teacher, Student, Parent)
const getFeeStructure = async (req, res) => {
  try {
    const feeStructure = await Fee.findById(req.params.id)
      .populate("createdBy", "firstName lastName")
      .populate("approvedBy", "firstName lastName")
      .populate("publishedBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName");

    if (!feeStructure) {
      return res.status(404).json({
        success: false,
        message: "Fee structure not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { feeStructure },
    });
  } catch (error) {
    console.error("Get fee structure error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching fee structure",
    });
  }
};

// @desc    Create new fee structure
// @route   POST /api/fees
// @access  Private (Admin)
const createFeeStructure = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const feeData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const feeStructure = await Fee.create(feeData);

    res.status(201).json({
      success: true,
      message: "Fee structure created successfully",
      data: { feeStructure },
    });
  } catch (error) {
    console.error("Create fee structure error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating fee structure",
    });
  }
};

// @desc    Update fee structure
// @route   PUT /api/fees/:id
// @access  Private (Admin)
const updateFeeStructure = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const feeStructure = await Fee.findById(req.params.id);

    if (!feeStructure) {
      return res.status(404).json({
        success: false,
        message: "Fee structure not found",
      });
    }

    req.body.lastModifiedBy = req.user._id;

    const updatedFeeStructure = await Fee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Fee structure updated successfully",
      data: { feeStructure: updatedFeeStructure },
    });
  } catch (error) {
    console.error("Update fee structure error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating fee structure",
    });
  }
};

// @desc    Delete fee structure
// @route   DELETE /api/fees/:id
// @access  Private (Admin only)
const deleteFeeStructure = async (req, res) => {
  try {
    const feeStructure = await Fee.findById(req.params.id);

    if (!feeStructure) {
      return res.status(404).json({
        success: false,
        message: "Fee structure not found",
      });
    }

    // Soft delete - change status to archived
    feeStructure.status = "archived";
    feeStructure.lastModifiedBy = req.user._id;
    await feeStructure.save();

    res.status(200).json({
      success: true,
      message: "Fee structure archived successfully",
    });
  } catch (error) {
    console.error("Delete fee structure error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting fee structure",
    });
  }
};

// @desc    Get fee structures by class
// @route   GET /api/fees/class/:className/:section
// @access  Private (Admin, Teacher, Student, Parent)
const getFeeStructuresByClass = async (req, res) => {
  try {
    const { className, section } = req.params;
    const { academicYear } = req.query;

    const feeStructures = await Fee.findByClass(className, section, academicYear);

    res.status(200).json({
      success: true,
      data: { feeStructures },
    });
  } catch (error) {
    console.error("Get fee structures by class error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching fee structures by class",
    });
  }
};

// @desc    Get all fee payments
// @route   GET /api/fees/payments
// @access  Private (Admin, Teacher)
const getFeePayments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, paymentStatus, startDate, endDate } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { invoiceNumber: new RegExp(search, "i") },
      ];
    }

    if (paymentStatus) filter.paymentStatus = paymentStatus;

    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const feePayments = await FeePayment.find(filter)
      .populate("student", "studentId user rollNumber")
      .populate("student.user", "firstName lastName")
      .populate("feeStructure", "feeStructureName feeCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await FeePayment.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        feePayments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get fee payments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching fee payments",
    });
  }
};

// @desc    Get single fee payment
// @route   GET /api/fees/payments/:id
// @access  Private (Admin, Teacher, Student-self, Parent)
const getFeePayment = async (req, res) => {
  try {
    const feePayment = await FeePayment.findById(req.params.id)
      .populate("student", "studentId user rollNumber")
      .populate("student.user", "firstName lastName email phone")
      .populate("feeStructure", "feeStructureName feeCode")
      .populate("createdBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName")
      .populate("payments.receivedBy", "firstName lastName");

    if (!feePayment) {
      return res.status(404).json({
        success: false,
        message: "Fee payment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { feePayment },
    });
  } catch (error) {
    console.error("Get fee payment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching fee payment",
    });
  }
};

// @desc    Create new fee payment/invoice
// @route   POST /api/fees/payments
// @access  Private (Admin)
const createFeePayment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const paymentData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const feePayment = await FeePayment.create(paymentData);

    res.status(201).json({
      success: true,
      message: "Fee payment/invoice created successfully",
      data: { feePayment },
    });
  } catch (error) {
    console.error("Create fee payment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating fee payment",
    });
  }
};

// @desc    Add payment to fee invoice
// @route   POST /api/fees/payments/:id/add-payment
// @access  Private (Admin)
const addPaymentToInvoice = async (req, res) => {
  try {
    const { paymentMethod, amount, referenceNumber, bankName, chequeNumber, chequeDate, remarks } = req.body;

    const feePayment = await FeePayment.findById(req.params.id);

    if (!feePayment) {
      return res.status(404).json({
        success: false,
        message: "Fee payment not found",
      });
    }

    const paymentData = {
      paymentMethod,
      amount,
      referenceNumber,
      bankName,
      chequeNumber,
      chequeDate,
      remarks,
      receivedBy: req.user._id,
      status: "success", // In real implementation, this would be pending until verified
    };

    await feePayment.addPayment(paymentData);

    res.status(200).json({
      success: true,
      message: "Payment added successfully",
      data: { feePayment },
    });
  } catch (error) {
    console.error("Add payment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding payment",
    });
  }
};

// @desc    Send payment reminder
// @route   POST /api/fees/payments/:id/send-reminder
// @access  Private (Admin)
const sendPaymentReminder = async (req, res) => {
  try {
    const { reminderType, message } = req.body;

    const feePayment = await FeePayment.findById(req.params.id);

    if (!feePayment) {
      return res.status(404).json({
        success: false,
        message: "Fee payment not found",
      });
    }

    await feePayment.sendReminder(reminderType, message);

    res.status(200).json({
      success: true,
      message: "Payment reminder sent successfully",
    });
  } catch (error) {
    console.error("Send payment reminder error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while sending payment reminder",
    });
  }
};

// @desc    Get overdue payments
// @route   GET /api/fees/payments/overdue
// @access  Private (Admin)
const getOverduePayments = async (req, res) => {
  try {
    const { days } = req.query;

    const overduePayments = await FeePayment.findOverdue(days);

    res.status(200).json({
      success: true,
      data: { overduePayments },
    });
  } catch (error) {
    console.error("Get overdue payments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching overdue payments",
    });
  }
};

// @desc    Get collection report
// @route   GET /api/fees/reports/collection
// @access  Private (Admin)
const getCollectionReport = async (req, res) => {
  try {
    const { startDate, endDate, className, section } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const report = await FeePayment.getCollectionReport(
      new Date(startDate),
      new Date(endDate),
      className,
      section
    );

    res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    console.error("Get collection report error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while generating collection report",
    });
  }
};

// @desc    Get student fee payments
// @route   GET /api/fees/payments/student/:studentId
// @access  Private (Admin, Teacher, Student-self, Parent)
const getStudentFeePayments = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear } = req.query;

    let filter = { student: studentId };
    
    if (academicYear) {
      // This would need to be joined with fee structure data
      filter.academicYear = academicYear;
    }

    const feePayments = await FeePayment.find(filter)
      .populate("feeStructure", "feeStructureName feeCode academicYear semester")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { feePayments },
    });
  } catch (error) {
    console.error("Get student fee payments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching student fee payments",
    });
  }
};

module.exports = {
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
};

