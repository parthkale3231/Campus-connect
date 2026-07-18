const Company = require('../../models/Company');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Company login (Predefined credentials)
 * @route POST /api/company/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find company with password field
        const company = await Company.findOne({ email }).select('+password');

        if (!company) {
            return sendError(res, 401, 'Invalid email or password');
        }

        // Check account status
        if (company.accountStatus !== 'Active') {
            return sendError(res, 403, `Your account is ${company.accountStatus}. Please contact administrator.`);
        }

        // Verify password
        const isPasswordValid = await company.comparePassword(password);
        if (!isPasswordValid) {
            return sendError(res, 401, 'Invalid email or password');
        }

        // Create session
        req.session.userId = company._id;
        req.session.userEmail = company.email;
        req.session.userRole = 'company';

        // Return safe company object
        const companyData = company.toSafeObject();

        sendSuccess(res, 200, 'Login successful', {
            company: companyData,
            isFirstLogin: company.isFirstLogin,
            message: company.isFirstLogin ? 'Please update your password for security.' : undefined
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update password (after first login or anytime)
 * @route PUT /api/company/auth/update-password
 * @access Private (Company)
 */
const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            return sendError(res, 400, 'Please provide all required fields');
        }

        if (newPassword !== confirmPassword) {
            return sendError(res, 400, 'New password and confirm password do not match');
        }

        if (newPassword.length < 6) {
            return sendError(res, 400, 'Password must be at least 6 characters');
        }

        // Find company with password
        const company = await Company.findById(req.session.userId).select('+password');

        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        // Verify current password
        const isPasswordValid = await company.comparePassword(currentPassword);
        if (!isPasswordValid) {
            return sendError(res, 401, 'Current password is incorrect');
        }

        // Update password
        company.password = newPassword;
        company.isFirstLogin = false;
        company.passwordChangedAt = new Date();
        await company.save();

        sendSuccess(res, 200, 'Password updated successfully', {
            message: 'Your password has been changed. Please use the new password for future logins.'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Company logout
 * @route POST /api/company/auth/logout
 * @access Private (Company)
 */
const logout = (req, res, next) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                return sendError(res, 500, 'Could not logout');
            }
            res.clearCookie('tpo.sid');
            sendSuccess(res, 200, 'Logout successful');
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current company session
 * @route GET /api/company/auth/session
 * @access Private (Company)
 */
const getSession = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return sendError(res, 401, 'Not authenticated');
        }

        const company = await Company.findById(req.session.userId);
        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        const companyData = company.toSafeObject();

        sendSuccess(res, 200, 'Session active', {
            company: companyData,
            isFirstLogin: company.isFirstLogin
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    login,
    updatePassword,
    logout,
    getSession
};
