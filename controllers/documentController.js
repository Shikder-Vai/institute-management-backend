const { Document, DocumentTemplate } = require("../models/Document");
const { validationResult } = require("express-validator");

// ============ DOCUMENT CONTROLLERS ============

// @desc    Get all documents
// @route   GET /api/documents
// @access  Private (Admin, Teacher)
const getDocuments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, documentType, category, status, associatedWith } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { documentName: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    if (documentType) filter.documentType = documentType;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (associatedWith) filter["associatedWith.entityType"] = associatedWith;

    const documents = await Document.find(filter)
      .populate("uploadedBy", "firstName lastName")
      .populate("verifiedBy", "firstName lastName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Document.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get documents error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching documents",
    });
  }
};

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Private (Based on access control)
const getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate("uploadedBy", "firstName lastName")
      .populate("verifiedBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName")
      .populate("shares.sharedWith", "firstName lastName")
      .populate("shares.sharedBy", "firstName lastName")
      .populate("comments.user", "firstName lastName")
      .populate("accessLog.user", "firstName lastName");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Log access
    await document.logAccess(req.user._id, "view", req.ip, req.get("User-Agent"));

    res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    console.error("Get document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching document",
    });
  }
};

// @desc    Upload new document
// @route   POST /api/documents
// @access  Private (All authenticated users)
const uploadDocument = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    // In a real implementation, file upload would be handled by middleware
    // For now, we'll assume file data is in req.body
    const documentData = {
      ...req.body,
      uploadedBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const document = await Document.create(documentData);

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      data: { document },
    });
  } catch (error) {
    console.error("Upload document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while uploading document",
    });
  }
};

// @desc    Update document
// @route   PUT /api/documents/:id
// @access  Private (Document owner or Admin)
const updateDocument = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    req.body.lastModifiedBy = req.user._id;

    const updatedDocument = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Document updated successfully",
      data: { document: updatedDocument },
    });
  } catch (error) {
    console.error("Update document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating document",
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private (Document owner or Admin)
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Soft delete - change status to deleted
    document.status = "deleted";
    document.lastModifiedBy = req.user._id;
    await document.save();

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("Delete document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting document",
    });
  }
};

// @desc    Share document with user
// @route   POST /api/documents/:id/share
// @access  Private (Document owner or Admin)
const shareDocument = async (req, res) => {
  try {
    const { userId, permissions, expiresAt } = req.body;

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    await document.shareWith(userId, req.user._id, permissions, expiresAt);

    // Log access
    await document.logAccess(req.user._id, "share", req.ip, req.get("User-Agent"));

    res.status(200).json({
      success: true,
      message: "Document shared successfully",
      data: { shares: document.shares },
    });
  } catch (error) {
    console.error("Share document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while sharing document",
    });
  }
};

// @desc    Verify document
// @route   PUT /api/documents/:id/verify
// @access  Private (Admin, Authorized verifier)
const verifyDocument = async (req, res) => {
  try {
    const { comments } = req.body;

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    await document.verify(req.user._id, comments);

    res.status(200).json({
      success: true,
      message: "Document verified successfully",
      data: { document },
    });
  } catch (error) {
    console.error("Verify document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while verifying document",
    });
  }
};

// @desc    Download document
// @route   GET /api/documents/:id/download
// @access  Private (Based on access control)
const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Log access
    await document.logAccess(req.user._id, "download", req.ip, req.get("User-Agent"));

    // In a real implementation, this would serve the actual file
    res.status(200).json({
      success: true,
      message: "Document download initiated",
      data: {
        downloadUrl: `/uploads/${document.file.filename}`,
        filename: document.file.originalName,
        mimetype: document.file.mimetype,
      },
    });
  } catch (error) {
    console.error("Download document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while downloading document",
    });
  }
};

// @desc    Get documents by entity
// @route   GET /api/documents/entity/:entityType/:entityId
// @access  Private (Based on access control)
const getDocumentsByEntity = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;

    const documents = await Document.findByEntity(entityType, entityId);

    res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    console.error("Get documents by entity error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching documents by entity",
    });
  }
};

// @desc    Get expiring documents
// @route   GET /api/documents/expiring
// @access  Private (Admin)
const getExpiringDocuments = async (req, res) => {
  try {
    const { days } = req.query;

    const documents = await Document.findExpiring(days);

    res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    console.error("Get expiring documents error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching expiring documents",
    });
  }
};

// @desc    Get user documents
// @route   GET /api/documents/my-documents
// @access  Private (All authenticated users)
const getUserDocuments = async (req, res) => {
  try {
    const { accessType } = req.query;

    const documents = await Document.findByUser(req.user._id, accessType);

    res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    console.error("Get user documents error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching user documents",
    });
  }
};

// ============ DOCUMENT TEMPLATE CONTROLLERS ============

// @desc    Get all document templates
// @route   GET /api/documents/templates
// @access  Private (Admin, Teacher)
const getDocumentTemplates = async (req, res) => {
  try {
    const { documentType, category, status } = req.query;

    let filter = {};

    if (documentType) filter.documentType = documentType;
    if (category) filter.category = category;
    if (status) filter.status = status;

    const templates = await DocumentTemplate.find(filter)
      .populate("createdBy", "firstName lastName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { templates },
    });
  } catch (error) {
    console.error("Get document templates error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching document templates",
    });
  }
};

// @desc    Get single document template
// @route   GET /api/documents/templates/:id
// @access  Private (Admin, Teacher)
const getDocumentTemplate = async (req, res) => {
  try {
    const template = await DocumentTemplate.findById(req.params.id)
      .populate("createdBy", "firstName lastName")
      .populate("lastModifiedBy", "firstName lastName");

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Document template not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { template },
    });
  } catch (error) {
    console.error("Get document template error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching document template",
    });
  }
};

// @desc    Create new document template
// @route   POST /api/documents/templates
// @access  Private (Admin)
const createDocumentTemplate = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const templateData = {
      ...req.body,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
    };

    const template = await DocumentTemplate.create(templateData);

    res.status(201).json({
      success: true,
      message: "Document template created successfully",
      data: { template },
    });
  } catch (error) {
    console.error("Create document template error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating document template",
    });
  }
};

// @desc    Generate document from template
// @route   POST /api/documents/templates/:id/generate
// @access  Private (Admin, Teacher)
const generateDocumentFromTemplate = async (req, res) => {
  try {
    const { templateData } = req.body;

    const template = await DocumentTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Document template not found",
      });
    }

    const generatedDocument = await template.generateDocument(templateData, req.user._id);

    res.status(200).json({
      success: true,
      message: "Document generated successfully",
      data: { generatedDocument },
    });
  } catch (error) {
    console.error("Generate document from template error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while generating document from template",
    });
  }
};

module.exports = {
  // Document controllers
  getDocuments,
  getDocument,
  uploadDocument,
  updateDocument,
  deleteDocument,
  shareDocument,
  verifyDocument,
  downloadDocument,
  getDocumentsByEntity,
  getExpiringDocuments,
  getUserDocuments,
  
  // Document Template controllers
  getDocumentTemplates,
  getDocumentTemplate,
  createDocumentTemplate,
  generateDocumentFromTemplate,
};

