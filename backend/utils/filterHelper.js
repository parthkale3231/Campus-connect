/**
 * Build filter query from request query parameters
 * @param {Object} queryParams - Request query parameters
 * @returns {Object} - MongoDB filter object
 */
const buildFilterQuery = (queryParams) => {
    const filter = {};

    // Status filter
    if (queryParams.status) {
        filter.status = queryParams.status;
    }

    // Job type filter
    if (queryParams.jobType) {
        filter.jobType = queryParams.jobType;
    }

    // Work mode filter
    if (queryParams.workMode) {
        filter.workMode = queryParams.workMode;
    }

    // Department filter
    if (queryParams.department) {
        filter.department = queryParams.department;
    }

    // Skills filter (match any skill)
    if (queryParams.skills) {
        const skillsArray = Array.isArray(queryParams.skills)
            ? queryParams.skills
            : queryParams.skills.split(',');
        filter.requiredSkills = { $in: skillsArray };
    }

    // CGPA filter
    if (queryParams.minCGPA) {
        filter['eligibilityCriteria.minimumCGPA'] = { $lte: parseFloat(queryParams.minCGPA) };
    }

    // Location filter
    if (queryParams.location) {
        filter.jobLocation = new RegExp(queryParams.location, 'i');
    }

    // Search filter (text search)
    if (queryParams.search) {
        filter.$text = { $search: queryParams.search };
    }

    // Date range filter
    if (queryParams.fromDate || queryParams.toDate) {
        filter.createdAt = {};
        if (queryParams.fromDate) {
            filter.createdAt.$gte = new Date(queryParams.fromDate);
        }
        if (queryParams.toDate) {
            filter.createdAt.$lte = new Date(queryParams.toDate);
        }
    }

    return filter;
};

/**
 * Build sort options from request query
 * @param {Object} queryParams - Request query parameters
 * @returns {Object} - MongoDB sort object
 */
const buildSortOptions = (queryParams) => {
    const sortOptions = {};

    if (queryParams.sortBy) {
        const sortField = queryParams.sortBy;
        const sortOrder = queryParams.sortOrder === 'asc' ? 1 : -1;
        sortOptions[sortField] = sortOrder;
    } else {
        // Default sort by creation date (newest first)
        sortOptions.createdAt = -1;
    }

    return sortOptions;
};

/**
 * Build pagination options
 * @param {Object} queryParams - Request query parameters
 * @returns {Object} - Pagination options
 */
const buildPaginationOptions = (queryParams) => {
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 10;
    const skip = (page - 1) * limit;

    return {
        page,
        limit,
        skip
    };
};

/**
 * Calculate pagination metadata
 * @param {Number} total - Total count of documents
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @returns {Object} - Pagination metadata
 */
const calculatePaginationMetadata = (total, page, limit) => {
    const totalPages = Math.ceil(total / limit);

    return {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
    };
};

module.exports = {
    buildFilterQuery,
    buildSortOptions,
    buildPaginationOptions,
    calculatePaginationMetadata
};
