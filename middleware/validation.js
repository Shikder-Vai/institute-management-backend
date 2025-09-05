const { body, param } = require("express-validator");

// User Validation
const validateRegister = [
  body("firstName").notEmpty().withMessage("First name is required"),
  body("lastName").notEmpty().withMessage("Last name is required"),
  body("email").isEmail().withMessage("Invalid email address"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("role").isIn(["admin", "teacher", "student", "parent"]).withMessage("Invalid role"),
];

const validateLogin = [
  body("email").isEmail().withMessage("Invalid email address"),
  body("password").notEmpty().withMessage("Password is required"),
];

const validateProfileUpdate = [
  body("firstName").optional().notEmpty().withMessage("First name cannot be empty"),
  body("lastName").optional().notEmpty().withMessage("Last name cannot be empty"),
  body("phone").optional().notEmpty().withMessage("Phone cannot be empty"),
  body("address.street").optional().notEmpty().withMessage("Street cannot be empty"),
  body("address.city").optional().notEmpty().withMessage("City cannot be empty"),
  body("address.state").optional().notEmpty().withMessage("State cannot be empty"),
  body("address.zipCode").optional().notEmpty().withMessage("Zip code cannot be empty"),
];

const validateChangePassword = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long"),
];

const validateForgotPassword = [
  body("email").isEmail().withMessage("Invalid email address"),
];

const validateResetPassword = [
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  param("token").notEmpty().withMessage("Reset token is required"),
];

const validateEmailVerification = [
  param("token").notEmpty().withMessage("Verification token is required"),
];

// Student Validation
const validateStudent = [
  body("user").notEmpty().withMessage("User ID is required"),
  body("dateOfBirth").isISO8601().withMessage("Invalid date of birth"),
  body("gender").isIn(["Male", "Female", "Other"]).withMessage("Invalid gender"),
  body("address.street").notEmpty().withMessage("Street is required"),
  body("address.city").notEmpty().withMessage("City is required"),
  body("address.state").notEmpty().withMessage("State is required"),
  body("address.zipCode").notEmpty().withMessage("Zip code is required"),
  body("contact.phone").notEmpty().withMessage("Phone number is required"),
  body("enrollmentDate").isISO8601().withMessage("Invalid enrollment date"),
  body("currentClass.className").notEmpty().withMessage("Class name is required"),
  body("currentClass.section").notEmpty().withMessage("Section is required"),
];

// Teacher Validation
const validateTeacher = [
  body("user").notEmpty().withMessage("User ID is required"),
  body("dateOfBirth").isISO8601().withMessage("Invalid date of birth"),
  body("gender").isIn(["Male", "Female", "Other"]).withMessage("Invalid gender"),
  body("address.street").notEmpty().withMessage("Street is required"),
  body("address.city").notEmpty().withMessage("City is required"),
  body("address.state").notEmpty().withMessage("State is required"),
  body("address.zipCode").notEmpty().withMessage("Zip code is required"),
  body("contact.phone").notEmpty().withMessage("Phone number is required"),
  body("employmentDate").isISO8601().withMessage("Invalid employment date"),
  body("department").notEmpty().withMessage("Department is required"),
  body("qualifications").isArray({ min: 1 }).withMessage("At least one qualification is required"),
];

// Course Validation
const validateCourse = [
  body("courseName").notEmpty().withMessage("Course name is required"),
  body("courseCode").notEmpty().withMessage("Course code is required"),
  body("credits").isInt({ min: 1 }).withMessage("Credits must be a positive integer"),
  body("department").notEmpty().withMessage("Department is required"),
  body("academicYear").notEmpty().withMessage("Academic year is required"),
  body("semester").notEmpty().withMessage("Semester is required"),
];

// Timetable Validation
const validateTimetable = [
  body("academicYear").notEmpty().withMessage("Academic year is required"),
  body("semester").notEmpty().withMessage("Semester is required"),
  body("className").notEmpty().withMessage("Class name is required"),
  body("section").notEmpty().withMessage("Section is required"),
  body("schedule").isArray({ min: 1 }).withMessage("Schedule cannot be empty"),
  body("schedule.*.dayOfWeek").notEmpty().withMessage("Day of week is required"),
  body("schedule.*.startTime").notEmpty().withMessage("Start time is required"),
  body("schedule.*.endTime").notEmpty().withMessage("End time is required"),
  body("schedule.*.subject").notEmpty().withMessage("Subject is required"),
  body("schedule.*.teacher").notEmpty().withMessage("Teacher is required"),
];

// Attendance Validation
const validateAttendance = [
  body("academicYear").notEmpty().withMessage("Academic year is required"),
  body("semester").notEmpty().withMessage("Semester is required"),
  body("date").isISO8601().withMessage("Invalid date"),
  body("class").notEmpty().withMessage("Class is required"),
  body("section").notEmpty().withMessage("Section is required"),
  body("subject").notEmpty().withMessage("Subject is required"),
  body("teacher").notEmpty().withMessage("Teacher is required"),
  body("records").isArray({ min: 1 }).withMessage("Attendance records cannot be empty"),
  body("records.*.student").notEmpty().withMessage("Student ID is required"),
  body("records.*.status").isIn(["Present", "Absent", "Late", "Leave"]).withMessage("Invalid attendance status"),
];

// Exam Validation
const validateExam = [
  body("examName").notEmpty().withMessage("Exam name is required"),
  body("academicYear").notEmpty().withMessage("Academic year is required"),
  body("semester").notEmpty().withMessage("Semester is required"),
  body("examType").notEmpty().withMessage("Exam type is required"),
  body("course").notEmpty().withMessage("Course ID is required"),
  body("schedule.examDate").isISO8601().withMessage("Invalid exam date"),
  body("schedule.startTime").notEmpty().withMessage("Start time is required"),
  body("schedule.endTime").notEmpty().withMessage("End time is required"),
  body("schedule.venue").notEmpty().withMessage("Venue is required"),
  body("configuration.totalMarks").isInt({ min: 1 }).withMessage("Total marks must be a positive integer"),
];

// Exam Result Validation
const validateExamResult = [
  body("studentId").notEmpty().withMessage("Student ID is required"),
  body("marksObtained").isInt({ min: 0 }).withMessage("Marks obtained must be a non-negative integer"),
];

// Fee Structure Validation
const validateFeeStructure = [
  body("feeStructureName").notEmpty().withMessage("Fee structure name is required"),
  body("academicYear").notEmpty().withMessage("Academic year is required"),
  body("feeComponents").isArray({ min: 1 }).withMessage("At least one fee component is required"),
  body("feeComponents.*.componentName").notEmpty().withMessage("Component name is required"),
  body("feeComponents.*.amount").isFloat({ min: 0 }).withMessage("Amount must be a non-negative number"),
  body("feeComponents.*.category").notEmpty().withMessage("Category is required"),
];

// Fee Payment Validation
const validateFeePayment = [
  body("student").notEmpty().withMessage("Student ID is required"),
  body("feeStructure").notEmpty().withMessage("Fee structure ID is required"),
  body("totalAmount").isFloat({ min: 0 }).withMessage("Total amount must be a non-negative number"),
  body("netAmount").isFloat({ min: 0 }).withMessage("Net amount is required"),
  body("dueDate").isISO8601().withMessage("Invalid due date"),
];

// Notice Validation
const validateNotice = [
  body("title").notEmpty().withMessage("Title is required"),
  body("content").notEmpty().withMessage("Content is required"),
  body("category").notEmpty().withMessage("Category is required"),
  body("targetAudience.roles").isArray({ min: 1 }).withMessage("At least one target role is required"),
];

// Message Validation
const validateMessage = [
  body("content").notEmpty().withMessage("Content is required"),
  body("recipients").isArray({ min: 1 }).withMessage("At least one recipient is required"),
];

// Message Group Validation
const validateMessageGroup = [
  body("groupName").notEmpty().withMessage("Group name is required"),
  body("groupType").notEmpty().withMessage("Group type is required"),
];

// Document Validation
const validateDocument = [
  body("documentName").notEmpty().withMessage("Document name is required"),
  body("documentType").notEmpty().withMessage("Document type is required"),
  body("category").notEmpty().withMessage("Category is required"),
  body("file.filename").notEmpty().withMessage("File name is required"),
  body("file.originalName").notEmpty().withMessage("Original file name is required"),
  body("file.mimetype").notEmpty().withMessage("File mimetype is required"),
  body("file.size").isInt({ min: 1 }).withMessage("File size is required"),
  body("file.path").notEmpty().withMessage("File path is required"),
  body("associatedWith.entityType").notEmpty().withMessage("Associated entity type is required"),
  body("associatedWith.entityId").notEmpty().withMessage("Associated entity ID is required"),
];

// Document Template Validation
const validateDocumentTemplate = [
  body("templateName").notEmpty().withMessage("Template name is required"),
  body("templateCode").notEmpty().withMessage("Template code is required"),
  body("documentType").notEmpty().withMessage("Document type is required"),
  body("category").notEmpty().withMessage("Category is required"),
  body("template.htmlContent").notEmpty().withMessage("HTML content is required"),
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
  validateEmailVerification,
  validateStudent,
  validateTeacher,
  validateCourse,
  validateTimetable,
  validateAttendance,
  validateExam,
  validateExamResult,
  validateFeeStructure,
  validateFeePayment,
  validateNotice,
  validateMessage,
  validateMessageGroup,
  validateDocument,
  validateDocumentTemplate,
};

