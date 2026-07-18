// Standardized response helper functions

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Success message
 * @param {Object} data - Response data
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
    const response = {
        status: 'success',
        message
    };

    if (data !== null) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Error message
 * @param {Object} errors - Validation errors or additional error details
 */
const sendError = (res, statusCode = 500, message = 'An error occurred', errors = null) => {
    const response = {
        status: 'error',
        message
    };

    if (errors !== null) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Success message
 * @param {Array} data - Array of data items
 * @param {Object} pagination - Pagination metadata
 */
const sendPaginatedResponse = (res, statusCode = 200, message = 'Success', data = [], pagination = {}) => {
    return res.status(statusCode).json({
        status: 'success',
        message,
        data,
        pagination: {
            page: pagination.page || 1,
            limit: pagination.limit || 10,
            total: pagination.total || 0,
            totalPages: pagination.totalPages || 0
        }
    });
};

module.exports = {
    sendSuccess,
    sendError,
    sendPaginatedResponse
};
