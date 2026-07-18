const Admin = require('../../models/Admin');
const { sendSuccess, sendError } = require('../../utils/responseHelper');
const { USER_ROLES } = require('../../config/constants');
const bcrypt = require('bcryptjs');

/**
 * Admin Login
 * @route POST /api/admin/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return sendError(res, 400, 'Please provide username and password');
        }

        const admin = await Admin.findOne({ username }).select('+password');

        if (!admin || !(await admin.comparePassword(password))) {
            return sendError(res, 401, 'Invalid credentials');
        }

        // Set session
        req.session.userId = admin._id;
        req.session.userRole = USER_ROLES.ADMIN;

        sendSuccess(res, 200, 'Login successful', {
            admin: {
                id: admin._id,
                username: admin.username,
                role: admin.role
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current admin info
 * @route GET /api/admin/auth/me
 */
const getMe = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.session.userId);
        if (!admin) {
            return sendError(res, 404, 'Admin not found');
        }

        sendSuccess(res, 200, 'Admin profile retrieved', { admin });
    } catch (error) {
        next(error);
    }
};

/**
 * Logout
 * @route POST /api/admin/auth/logout
 */
const logout = async (req, res, next) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                return next(err);
            }
            res.clearCookie('connect.sid');
            sendSuccess(res, 200, 'Logged out successfully');
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Admin Credentials
 * @route PUT /api/admin/auth/update-credentials
 */
const updateCredentials = async (req, res, next) => {
    try {
        const { username, currentPassword, newPassword } = req.body;

        const admin = await Admin.findById(req.session.userId).select('+password');
        if (!admin) {
            return sendError(res, 404, 'Admin not found');
        }

        // Verify current password if changing sensitive info
        if (currentPassword && !(await admin.comparePassword(currentPassword))) {
            return sendError(res, 401, 'Invalid current password');
        }

        if (username) admin.username = username;
        if (newPassword) {
            if (newPassword.length < 6) return sendError(res, 400, 'Password must be at least 6 characters');
            admin.password = newPassword; // Will be hashed by pre-save hook
        }

        await admin.save();

        // Remove password from response
        const adminData = admin.toObject();
        delete adminData.password;

        sendSuccess(res, 200, 'Credentials updated successfully', { admin: adminData });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    login,
    getMe,
    logout,
    updateCredentials
};
