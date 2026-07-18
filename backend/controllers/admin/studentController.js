const User = require('../../models/User');
const Application = require('../../models/Application');
const { sendSuccess, sendError, sendPaginatedResponse } = require('../../utils/responseHelper');

/**
 * Get All Students (with filters & pagination)
 * @route GET /api/admin/students
 */
const getAllStudents = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, department, year, status } = req.query;
        const query = {};

        if (department) query.department = department;
        if (year) query.year = year;
        if (status) query.accountStatus = status;

        console.log('Fetching students with query:', query);

        const students = await User.find(query)
            .select('-password')
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        console.log(`Found ${students.length} students`);

        const total = await User.countDocuments(query);

        sendPaginatedResponse(res, 200, 'Students list retrieved', students, {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get Student Details (Full info + Applications)
 * @route GET /api/admin/students/:id
 */
const getStudentDetails = async (req, res, next) => {
    try {
        const student = await User.findById(req.params.id).select('-password');
        if (!student) return sendError(res, 404, 'Student not found');

        const applications = await Application.find({ applicant: student._id })
            .populate('company', 'companyName')
            .populate('jobOffer', 'jobTitle');

        sendSuccess(res, 200, 'Student details retrieved', {
            student,
            applications
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create Student (Directly by Admin)
 * @route POST /api/admin/students
 */
const createStudent = async (req, res, next) => {
    try {
        const { fullName, email, password, rollNumber, department, year, mobile } = req.body;

        const existingUser = await User.findOne({ $or: [{ email }, { rollNumber }] });
        if (existingUser) {
            return sendError(res, 400, 'Student with this email or roll number already exists');
        }

        const newUser = await User.create({
            fullName,
            email,
            password,
            rollNumber,
            department,
            year,
            personalInfo: { mobile }
        });

        // Don't send password back
        const studentData = newUser.toObject();
        delete studentData.password;

        sendSuccess(res, 201, 'Student created successfully', { student: studentData });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Student Status (Block/Unblock)
 * @route PUT /api/admin/students/:id/status
 */
const updateStudentStatus = async (req, res, next) => {
    try {
        const { status } = req.body; // 'Active', 'Suspended'
        const student = await User.findByIdAndUpdate(
            req.params.id,
            { accountStatus: status },
            { new: true }
        ).select('-password');

        if (!student) return sendError(res, 404, 'Student not found');

        sendSuccess(res, 200, 'Student status updated', { student });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllStudents,
    getStudentDetails,
    createStudent,
    updateStudentStatus
};
