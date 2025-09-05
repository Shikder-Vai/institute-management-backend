const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/documentController");
const { protect, authorize } = require("../middleware/auth");
const { validateDocument, validateDocumentTemplate } = require("../middleware/validation");

// Apply authentication to all routes
router.use(protect);

// ============ DOCUMENT ROUTES ============

// @route   GET /api/documents
// @desc    Get all documents with pagination and filters
// @access  Private (Admin, Teacher)
router.get("/", authorize("admin", "teacher"), getDocuments);

// @route   POST /api/documents
// @desc    Upload new document
// @access  Private (All authenticated users)
router.post("/", validateDocument, uploadDocument);

// @route   GET /api/documents/my-documents
// @desc    Get user's documents
// @access  Private (All authenticated users)
router.get("/my-documents", getUserDocuments);

// @route   GET /api/documents/expiring
// @desc    Get expiring documents
// @access  Private (Admin)
router.get("/expiring", authorize("admin"), getExpiringDocuments);

// @route   GET /api/documents/entity/:entityType/:entityId
// @desc    Get documents by entity
// @access  Private (Based on access control)
router.get("/entity/:entityType/:entityId", getDocumentsByEntity);

// @route   GET /api/documents/:id
// @desc    Get single document by ID
// @access  Private (Based on access control)
router.get("/:id", getDocument);

// @route   PUT /api/documents/:id
// @desc    Update document
// @access  Private (Document owner or Admin)
router.put("/:id", validateDocument, updateDocument);

// @route   DELETE /api/documents/:id
// @desc    Delete document
// @access  Private (Document owner or Admin)
router.delete("/:id", deleteDocument);

// @route   POST /api/documents/:id/share
// @desc    Share document with user
// @access  Private (Document owner or Admin)
router.post("/:id/share", shareDocument);

// @route   PUT /api/documents/:id/verify
// @desc    Verify document
// @access  Private (Admin, Authorized verifier)
router.put("/:id/verify", authorize("admin", "teacher"), verifyDocument);

// @route   GET /api/documents/:id/download
// @desc    Download document
// @access  Private (Based on access control)
router.get("/:id/download", downloadDocument);

// ============ DOCUMENT TEMPLATE ROUTES ============

// @route   GET /api/documents/templates
// @desc    Get all document templates
// @access  Private (Admin, Teacher)
router.get("/templates", authorize("admin", "teacher"), getDocumentTemplates);

// @route   POST /api/documents/templates
// @desc    Create new document template
// @access  Private (Admin)
router.post("/templates", authorize("admin"), validateDocumentTemplate, createDocumentTemplate);

// @route   GET /api/documents/templates/:id
// @desc    Get single document template by ID
// @access  Private (Admin, Teacher)
router.get("/templates/:id", authorize("admin", "teacher"), getDocumentTemplate);

// @route   POST /api/documents/templates/:id/generate
// @desc    Generate document from template
// @access  Private (Admin, Teacher)
router.post("/templates/:id/generate", authorize("admin", "teacher"), generateDocumentFromTemplate);

module.exports = router;

