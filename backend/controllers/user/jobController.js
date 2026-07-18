const JobOffer = require('../../models/JobOffer');
const User = require('../../models/User');
const Application = require('../../models/Application');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Browse all active job offers (with filters)
 * @route GET /api/user/jobs
 */
const browseJobs = async (req, res, next) => {
    try {
        const {
            search,
            department,
            offerType,
            workMode,
            location,
            minCompensation,
            page = 1,
            limit = 10
        } = req.query;

        // Build filter query
        const filter = { status: 'Active', applicationDeadline: { $gte: new Date() } };

        if (department) filter.department = department;
        if (offerType) filter.offerType = offerType;
        if (workMode) filter.workMode = workMode;
        if (location) filter.workLocation = { $regex: location, $options: 'i' };
        if (minCompensation) filter['compensation.amount'] = { $gte: Number(minCompensation) };

        // Text search
        if (search) {
            filter.$text = { $search: search };
        }

        const skip = (page - 1) * limit;

        const jobs = await JobOffer.find(filter)
            .populate('company', 'companyName industry websiteURL headOfficeLocation companySize companyType')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await JobOffer.countDocuments(filter);

        sendSuccess(res, 200, 'Jobs retrieved successfully', {
            jobs,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single job offer details (with eligibility check)
 * @route GET /api/user/jobs/:id
 */
const getJobDetails = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;

        const job = await JobOffer.findOne({ _id: id, status: 'Active' })
            .populate('company', 'companyName industry companyDescription websiteURL headOfficeLocation contactPerson companySize companyType yearOfEstablishment');

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        // Get student details for eligibility check
        const student = await User.findById(userId);
        const eligibility = job.isStudentEligible(student);

        // Check if already applied
        const existingApplication = await Application.findOne({ user: userId, jobOffer: id });

        sendSuccess(res, 200, 'Job details retrieved', {
            job,
            eligibility,
            alreadyApplied: !!existingApplication,
            isAcceptingApplications: job.isAcceptingApplications()
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get recommended jobs for student
 * @route GET /api/user/jobs/recommended
 */
const getRecommendedJobs = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const student = await User.findById(userId);

        // Build match criteria based on student profile
        const filter = {
            status: 'Active',
            applicationDeadline: { $gte: new Date() }
        };

        // Match student's skills
        if (student.skillsAndInterests?.technicalSkills?.programmingLanguages?.length > 0) {
            filter.requiredSkills = {
                $in: [
                    ...student.skillsAndInterests.technicalSkills.programmingLanguages,
                    ...(student.skillsAndInterests.technicalSkills.frameworks || []),
                    ...(student.skillsAndInterests.technicalSkills.technologies || [])
                ]
            };
        }

        // Match eligibility
        filter.$or = [
            { 'eligibilityCriteria.allowedBranches': { $size: 0 } },
            { 'eligibilityCriteria.allowedBranches': student.department }
        ];

        const jobs = await JobOffer.find(filter)
            .populate('company', 'companyName industry websiteURL')
            .limit(10)
            .sort({ createdAt: -1 });

        sendSuccess(res, 200, 'Recommended jobs retrieved', { jobs });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    browseJobs,
    getJobDetails,
    getRecommendedJobs
};
