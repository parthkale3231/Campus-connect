const Application = require('../../models/Application');
const JobOffer = require('../../models/JobOffer');
const User = require('../../models/User');
const mongoose = require('mongoose');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Apply for a job
 * @route POST /api/user/applications
 */
const applyForJob = async (req, res, next) => {
    try {
        const { jobOfferId, coverLetter, resumeId } = req.body;
        const userId = req.session.userId;

        // Check if job exists and is active
        const job = await JobOffer.findById(jobOfferId);
        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        // Check if accepting applications
        if (!job.isAcceptingApplications()) {
            return sendError(res, 400, 'This job offer is no longer accepting applications');
        }

        // Get student details for eligibility check
        const student = await User.findById(userId);
        const eligibility = job.isStudentEligible(student);

        if (!eligibility.eligible) {
            return sendError(res, 400, eligibility.reason);
        }

        // Check if user has already applied
        const existingApplication = await Application.findOne({
            user: userId,
            jobOffer: jobOfferId
        });

        if (existingApplication) {
            return sendError(res, 400, 'You have already applied for this job');
        }

        // Get resume details if provided
        let resumeUsed = null;
        if (resumeId) {
            const resume = student.resumes.id(resumeId);
            if (resume) {
                resumeUsed = {
                    fileName: resume.fileName,
                    filePath: resume.filePath
                };
            }
        } else if (student.resumes.length > 0) {
            const defaultResume = student.resumes.find(r => r.isDefault) || student.resumes[0];
            resumeUsed = {
                fileName: defaultResume.fileName,
                filePath: defaultResume.filePath
            };
        }

        // Create application
        const application = await Application.create({
            user: userId,
            jobOffer: jobOfferId,
            company: job.company,
            coverLetter,
            resumeUsed,
            status: 'Applied'
        });

        // Populate application details
        await application.populate('jobOffer', 'jobTitle offerType department workLocation compensation');
        await application.populate('company', 'companyName industry');

        sendSuccess(res, 201, 'Application submitted successfully', { application });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all user applications
 * @route GET /api/user/applications
 */
const getMyApplications = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const { status } = req.query;

        const filter = { user: userId };
        if (status) {
            filter.status = status;
        }

        const applications = await Application.find(filter)
            .populate('jobOffer', 'jobTitle offerType department workLocation compensation applicationDeadline')
            .populate('company', 'companyName industry websiteURL')
            .sort({ appliedAt: -1 });

        // Add progress stage to each application
        const applicationsWithProgress = applications.map(app => ({
            ...app.toObject(),
            progressStage: app.getProgressStage()
        }));

        sendSuccess(res, 200, 'Applications retrieved successfully', {
            applications: applicationsWithProgress,
            count: applications.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single application details
 * @route GET /api/user/applications/:id
 */
const getApplicationById = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const application = await Application.findOne({
            _id: req.params.id,
            user: userId
        })
            .populate('jobOffer')
            .populate('company', 'companyName industry website URL companyDescription contactPerson');

        if (!application) {
            return sendError(res, 404, 'Application not found');
        }

        sendSuccess(res, 200, 'Application details retrieved', {
            application: {
                ...application.toObject(),
                progressStage: application.getProgressStage()
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Withdraw application
 * @route DELETE /api/user/applications/:id
 */
const withdrawApplication = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const { withdrawalReason } = req.body;

        const application = await Application.findOne({
            _id: req.params.id,
            user: userId
        });

        if (!application) {
            return sendError(res, 404, 'Application not found');
        }

        if (!application.canWithdraw()) {
            return sendError(res, 400, 'Cannot withdraw this application');
        }

        application.status = 'Withdrawn';
        application.isWithdrawn = true;
        application.withdrawnAt = new Date();
        application.withdrawalReason = withdrawalReason;
        application.lastUpdatedBy = 'Student';

        await application.save();

        sendSuccess(res, 200, 'Application withdrawn successfully', { application });
    } catch (error) {
        next(error);
    }
};

/**
 * Get application statistics
 * @route GET /api/user/applications/stats
 */
const getApplicationStats = async (req, res, next) => {
    try {
        const userId = req.session.userId;

        const stats = await Application.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId) } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const formattedStats = {
            total: 0,
            applied: 0,
            shortlisted: 0,
            interviewScheduled: 0,
            selected: 0,
            rejected: 0,
            withdrawn: 0
        };

        stats.forEach(stat => {
            const status = stat._id.toLowerCase().replace(/ /g, '');
            formattedStats[status] = stat.count;
            if (stat._id !== 'Withdrawn') {
                formattedStats.total += stat.count;
            }
        });

        sendSuccess(res, 200, 'Application statistics', { stats: formattedStats });
    } catch (error) {
        next(error);
    }
};

/**
 * Get application history (Selected/Rejected applications)
 * @route GET /api/user/applications/history
 */
const getApplicationHistory = async (req, res, next) => {
    try {
        const userId = req.session.userId;
        const { outcome, company, domain, startDate, endDate } = req.query;

        const filter = {
            user: userId,
            status: { $in: ['Selected', 'Rejected'] }
        };

        if (outcome) filter.status = outcome;

        if (startDate || endDate) {
            filter.appliedAt = {};
            if (startDate) filter.appliedAt.$gte = new Date(startDate);
            if (endDate) filter.appliedAt.$lte = new Date(endDate);
        }

        let applications = await Application.find(filter)
            .populate('jobOffer', 'jobTitle offerType department workLocation')
            .populate('company', 'companyName industry websiteURL')
            .sort({ updatedAt: -1 });

        // Additional filtering on populated fields
        if (company) {
            applications = applications.filter(app =>
                app.company?.companyName?.toLowerCase().includes(company.toLowerCase())
            );
        }

        if (domain) {
            applications = applications.filter(app =>
                app.jobOffer?.department?.toLowerCase().includes(domain.toLowerCase())
            );
        }

        sendSuccess(res, 200, 'Application history retrieved successfully', {
            applications,
            count: applications.length,
            summary: {
                totalSelected: applications.filter(a => a.status === 'Selected').length,
                totalRejected: applications.filter(a => a.status === 'Rejected').length
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    applyForJob,
    getMyApplications,
    getApplicationById,
    withdrawApplication,
    getApplicationStats,
    getApplicationHistory
};
