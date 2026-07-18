const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/responseHelper');

/**
 * Validation result handler
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return sendError(res, 400, 'Validation failed', errors.array());
    }

    next();
};

/**
 * User registration validation
 */
const validateUserRegistration = [
    body('fullName')
        .trim()
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ min: 3 })
        .withMessage('Full name must be at least 3 characters'),
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail()
        .custom((email) => {
            const allowedDomains = ['@vit.edu', '@pict.edu'];
            if (!allowedDomains.some(domain => email.endsWith(domain))) {
                throw new Error('Please use a valid college email (@vit.edu or @pict.edu)');
            }
            return true;
        }),
    body('password')
        .isLength({ min: 6, max: 20 })
        .withMessage('Password must be between 6-20 characters'),
    body('rollNumber')
        .trim()
        .notEmpty()
        .withMessage('Roll number is required')
        .isLength({ min: 3 })
        .withMessage('Roll number must be at least 3 characters'),
    body('department')
        .trim()
        .notEmpty()
        .withMessage('Department is required')
        .isIn(['CSE', 'IT', 'AIDS', 'Mechanical', 'Civil', 'Electronics', 'Electrical', 'Other'])
        .withMessage('Please select a valid department'),
    body('year')
        .trim()
        .notEmpty()
        .withMessage('Year of study is required')
        .isIn(['FE', 'SE', 'TE', 'BE'])
        .withMessage('Year must be FE, SE, TE, or BE'),
    handleValidationErrors
];

/**
 * User login validation
 */
const validateLogin = [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    handleValidationErrors
];

/**
 * Profile update validation
 */
const validateProfileUpdate = [
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('cgpa')
        .optional()
        .isFloat({ min: 0, max: 10 })
        .withMessage('CGPA must be between 0 and 10'),
    body('backlogs')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Backlogs must be a non-negative number'),
    handleValidationErrors
];

/**
 * Job offer creation validation
 */
const validateJobCreation = [
    body('jobTitle')
        .trim()
        .notEmpty()
        .withMessage('Job title is required'),
    body('jobDescription')
        .trim()
        .notEmpty()
        .withMessage('Job description is required'),
    body('offerType')
        .isIn(['Internship', 'Full-Time', 'Part-Time', 'Contract'])
        .withMessage('Invalid offer type'),
    body('numberOfOpenings')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Number of openings must be at least 1'),
    body('department')
        .notEmpty()
        .withMessage('Department is required'),
    body('workMode')
        .isIn(['Onsite', 'Remote', 'Hybrid'])
        .withMessage('Invalid work mode'),
    body('applicationDeadline')
        .isISO8601()
        .toDate()
        .withMessage('Invalid application deadline'),
    handleValidationErrors
];

/**
 * Application status update validation
 */
const validateStatusUpdate = [
    body('status')
        .isIn(['pending', 'shortlisted', 'rejected', 'selected', 'withdrawn'])
        .withMessage('Invalid status'),
    handleValidationErrors
];

/**
 * MongoDB ObjectId validation
 */
const validateObjectId = (paramName) => [
    param(paramName)
        .isMongoId()
        .withMessage(`Invalid ${paramName}`),
    handleValidationErrors
];

module.exports = {
    handleValidationErrors,
    validateUserRegistration,
    validateLogin,
    validateProfileUpdate,
    validateJobCreation,
    validateStatusUpdate,
    validateObjectId
};
