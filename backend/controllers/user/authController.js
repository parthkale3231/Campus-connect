const User = require('../../models/User');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Register a new student
 * @route POST /api/user/auth/register
 * @access Public
 */
const register = async (req, res, next) => {
    try {
        const { fullName, email, password, rollNumber, department, year } = req.body;

        // Check if email already exists
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return sendError(res, 400, 'This email is already registered');
        }

        // Check if roll number already exists
        const existingRollNumber = await User.findOne({ rollNumber: rollNumber.toUpperCase() });
        if (existingRollNumber) {
            return sendError(res, 400, 'This roll number is already registered');
        }

        // Create new student
        const student = await User.create({
            fullName,
            email,
            password,
            rollNumber: rollNumber.toUpperCase(),
            department,
            year
        });

        // Create session
        req.session.userId = student._id;
        req.session.userEmail = student.email;
        req.session.userRole = 'student';

        // Return safe user object
        const studentData = student.toSafeObject();

        sendSuccess(res, 201, 'Registration successful', {
            student: studentData,
            message: 'Account created successfully. Please complete your profile.'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login student
 * @route POST /api/user/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find student with password field
        const student = await User.findOne({ email }).select('+password');

        if (!student) {
            return sendError(res, 401, 'Invalid email or password');
        }

        // Check account status
        if (student.accountStatus !== 'Active') {
            return sendError(res, 403, `Your account is ${student.accountStatus}. Please contact administrator.`);
        }

        // Verify password
        const isPasswordValid = await student.comparePassword(password);
        if (!isPasswordValid) {
            return sendError(res, 401, 'Invalid email or password');
        }

        // Create session
        req.session.userId = student._id;
        req.session.userEmail = student.email;
        req.session.userRole = 'student';

        // Return safe user object
        const studentData = student.toSafeObject();

        sendSuccess(res, 200, 'Login successful', {
            student: studentData
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Logout user
 * @route POST /api/user/logout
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
 * Get current user session
 * @route GET /api/user/session
 */
const getSession = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return sendError(res, 401, 'Not authenticated');
        }

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        sendSuccess(res, 200, 'Session active', { user: user.toSafeObject() });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    logout,
    getSession
};
