const { sendError } = require('../utils/responseHelper');
const { USER_ROLES } = require('../config/constants');

/**
 * Check if user is authenticated
 */
const isAuthenticated = (req, res, next) => {
    console.log('[AUTH] Checking isAuthenticated. Session:', req.session?.userId ? 'Valid' : 'Invalid', 'Role:', req.session?.userRole);
    if (req.session && req.session.userId) {
        return next();
    }

    return sendError(res, 401, 'Please login to access this resource');
};

/**
 * Check if user is a student
 */
const isStudent = (req, res, next) => {
    console.log('[AUTH] Checking isStudent. Session:', req.session?.userId ? 'Valid' : 'Invalid', 'Role:', req.session?.userRole);

    if (!req.session || !req.session.userId) {
        return sendError(res, 401, 'Please login to access this resource');
    }

    if (req.session.userRole === USER_ROLES.STUDENT) {
        return next();
    }

    return sendError(res, 403, 'Access denied. Students only.');
};

/**
 * Check if user is a company
 */
const isCompany = (req, res, next) => {
    console.log('[AUTH] Checking isCompany. Session:', req.session?.userId ? 'Valid' : 'Invalid', 'Role:', req.session?.userRole);

    if (!req.session || !req.session.userId) {
        return sendError(res, 401, 'Please login to access this resource');
    }

    if (req.session.userRole === USER_ROLES.COMPANY) {
        return next();
    }

    return sendError(res, 403, 'Access denied. Companies only.');
};

/**
 * Check if user is an admin (for future use)
 */
const isAdmin = (req, res, next) => {
    console.log('[AUTH] Checking isAdmin. Role:', req.session?.userRole);
    if (req.session && req.session.userRole === USER_ROLES.ADMIN) {
        return next();
    }

    return sendError(res, 403, 'Access denied. Admins only.');
};

/**
 * Attach user data to request
 * This middleware should be used after isAuthenticated
 */
const attachUser = async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return next();
        }

        const { User, Company } = require('../models');

        let user;
        if (req.session.userRole === USER_ROLES.STUDENT) {
            user = await User.findById(req.session.userId).select('-password');
        } else if (req.session.userRole === USER_ROLES.COMPANY) {
            user = await Company.findById(req.session.userId).select('-password');
        } else if (req.session.userRole === USER_ROLES.ADMIN) {
            const Admin = require('../models/Admin');
            user = await Admin.findById(req.session.userId).select('-password');
        }

        if (user) {
            req.user = user;
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    isAuthenticated,
    isStudent,
    isCompany,
    isAdmin,
    attachUser
};
