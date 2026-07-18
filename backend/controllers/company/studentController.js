const recommendationEngine = require('../../services/recommendationEngine');
const JobOffer = require('../../models/JobOffer');
const User = require('../../models/User');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Get recommended students based on active job requirements
 * @route GET /api/company/students/recommended
 */
const getRecommendedStudents = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        // Get active jobs for this company
        const jobs = await JobOffer.find({
            company: companyId,
            status: 'Active'
        });

        if (jobs.length === 0) {
            return sendSuccess(res, 200, 'No active jobs found for recommendations', { students: [] });
        }

        // Collect all required skills from active jobs
        const allRequiredSkills = new Set();
        jobs.forEach(job => {
            if (job.requiredSkills && Array.isArray(job.requiredSkills)) {
                job.requiredSkills.forEach(skill => allRequiredSkills.add(skill.toLowerCase()));
            }
        });

        const skillsArray = Array.from(allRequiredSkills);

        if (skillsArray.length === 0) {
            return sendSuccess(res, 200, 'No skills defined in active jobs', { students: [] });
        }

        // Find potential candidates (pre-filtering to reduce load)
        // Using explicit regex for flexibility
        const students = await User.find({
            $or: [
                { 'skillsAndInterests.technicalSkills.programmingLanguages': { $in: skillsArray.map(s => new RegExp(s, 'i')) } },
                { 'skillsAndInterests.technicalSkills.frameworks': { $in: skillsArray.map(s => new RegExp(s, 'i')) } },
                { 'skillsAndInterests.technicalSkills.technologies': { $in: skillsArray.map(s => new RegExp(s, 'i')) } }
            ]
        }).select('fullName email rollNumber department year academicDetails skillsAndInterests projectsAndExperience bio');

        console.log(`DEBUG COMP REC: Found ${students.length} students after pre-filter`);
        // Log all found emails to see if our good candidate is there
        students.forEach(s => console.log('DEBUG Found Email:', s.email));

        // Scoring Logic using Recommendation Engine
        const studentsWithScore = students.map(student => {
            let bestMatch = { score: 0, details: {} };

            for (const job of jobs) {
                const result = recommendationEngine.analyzeCandidate(student, job);
                if (result.score > bestMatch.score) {
                    bestMatch = result;
                    bestMatch.jobTitle = job.jobTitle;
                }
            }

            return {
                ...student.toObject(),
                matchScore: bestMatch.score,
                matchAnalysis: bestMatch.details,
                recommendedFor: bestMatch.jobTitle
            };
        });

        // Sort by match score descending
        studentsWithScore.sort((a, b) => b.matchScore - a.matchScore);

        sendSuccess(res, 200, 'Recommended students retrieved', {
            students: studentsWithScore.slice(0, 20)
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Search students with filters
 * @route POST /api/company/students/search
 */
const searchStudents = async (req, res, next) => {
    try {
        const { minCGPA, department, skills, year } = req.body;

        const query = {};

        // Filter by CGPA
        if (minCGPA) {
            query['academicDetails.currentDegree.currentCGPA'] = { $gte: parseFloat(minCGPA) };
        }

        // Filter by Department
        if (department) {
            query['department'] = department;
        }

        // Filter by Year
        if (year) {
            query['year'] = year;
        }

        // Filter by Skills (Regex search)
        if (skills && skills.length > 0) {
            const skillRegex = skills.map(skill => new RegExp(skill, 'i'));
            query['$or'] = [
                { 'skillsAndInterests.technicalSkills.programmingLanguages': { $in: skillRegex } },
                { 'skillsAndInterests.technicalSkills.frameworks': { $in: skillRegex } },
                { 'skillsAndInterests.technicalSkills.technologies': { $in: skillRegex } }
            ];
        }

        const students = await User.find(query)
            .select('fullName email rollNumber department year academicDetails skillsAndInterests');

        sendSuccess(res, 200, 'Students found', {
            students,
            count: students.length
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Bulk invite students
 * @route POST /api/company/students/bulk-invite
 */
const bulkInvite = async (req, res, next) => {
    try {
        const { studentIds, jobOfferId, message } = req.body;
        const companyId = req.session.userId;

        if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
            return sendError(res, 400, 'Please provide a list of student IDs');
        }

        // In a real app, this would create Notifications or send Emails
        // For now, we'll just acknowledge the request

        // Verify job belongs to company if provided
        if (jobOfferId) {
            const job = await JobOffer.findOne({ _id: jobOfferId, company: companyId });
            if (!job) {
                return sendError(res, 404, 'Job offer not found');
            }
        }

        // Mock success
        sendSuccess(res, 200, `Successfully sent invites to ${studentIds.length} students`);

    } catch (error) {
        next(error);
    }
};

/**
 * Get student by ID
 * @route GET /api/company/students/:id
 */
const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const student = await User.findById(id).select('-password');

        if (!student) {
            return sendError(res, 404, 'Student not found');
        }

        sendSuccess(res, 200, 'Student details retrieved', { student });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getRecommendedStudents,
    searchStudents,
    bulkInvite,
    getStudentById
};
