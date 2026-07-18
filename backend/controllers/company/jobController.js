const JobOffer = require('../../models/JobOffer');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Create a new job offer
 * @route POST /api/company/jobs
 */
const createJob = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const Company = require('../../models/Company');

        // Get company to add posted by info
        const company = await Company.findById(companyId);

        const jobData = {
            ...req.body,
            company: companyId,
            postedBy: company?.contactPerson?.name || company?.companyName
        };

        const job = await JobOffer.create(jobData);

        sendSuccess(res, 201, 'Job offer created successfully', { job });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all company job offers
 * @route GET /api/company/jobs
 */
const getCompanyJobs = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { status } = req.query;

        const filter = { company: companyId };
        if (status) {
            filter.status = status;
        }

        const jobs = await JobOffer.find(filter).sort({ createdAt: -1 });

        sendSuccess(res, 200, 'Jobs retrieved successfully', {
            jobs,
            count: jobs.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single job offer
 * @route GET /api/company/jobs/:id
 */
const getJobById = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        const job = await JobOffer.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        sendSuccess(res, 200, 'Job details retrieved', { job });
    } catch (error) {
        next(error);
    }
};

/**
 * Update job offer
 * @route PUT /api/company/jobs/:id
 */
const updateJob = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const updates = req.body;

        // Prevent updating company reference
        delete updates.company;
        delete updates._id;

        const job = await JobOffer.findOneAndUpdate(
            { _id: req.params.id, company: companyId },
            updates,
            { new: true, runValidators: true }
        );

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        sendSuccess(res, 200, 'Job offer updated successfully', { job });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete job offer
 * @route DELETE /api/company/jobs/:id
 */
const deleteJob = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        const job = await JobOffer.findOneAndDelete({
            _id: req.params.id,
            company: companyId
        });

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        sendSuccess(res, 200, 'Job offer deleted successfully');
    } catch (error) {
        next(error);
    }
};

/**
 * Toggle job status (active/inactive)
 * @route PATCH /api/company/jobs/:id/status
 */
const toggleJobStatus = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { status } = req.body;

        const job = await JobOffer.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        job.status = status;
        await job.save();

        sendSuccess(res, 200, 'Job status updated', { job });
    } catch (error) {
        next(error);
    }
};

/**
 * Get job offer statistics
 * @route GET /api/company/jobs/:id/stats
 */
const getJobStats = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        const job = await JobOffer.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!job) {
            return sendError(res, 404, 'Job offer not found');
        }

        const stats = {
            totalApplications: job.totalApplications,
            shortlistedCount: job.shortlistedCount,
            selectedCount: job.selectedCount,
            numberOfOpenings: job.numberOfOpenings,
            remainingOpenings: job.numberOfOpenings - job.selectedCount
        };

        sendSuccess(res, 200, 'Job statistics', { stats });
    } catch (error) {
        next(error);
    }
};

/**
 * Get company dashboard statistics
 * @route GET /api/company/dashboard/stats
 */
const getDashboardStats = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        const stats = await JobOffer.aggregate([
            { $match: { company: companyId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalApplications: { $sum: '$totalApplications' },
                    totalShortlisted: { $sum: '$shortlistedCount' },
                    totalSelected: { $sum: '$selectedCount' }
                }
            }
        ]);

        const formattedStats = {
            totalJobs: 0,
            activeJobs: 0,
            inactiveJobs: 0,
            totalApplications: 0,
            totalShortlisted: 0,
            totalSelected: 0
        };

        stats.forEach(stat => {
            formattedStats.totalJobs += stat.count;
            formattedStats.totalApplications += stat.totalApplications;
            formattedStats.totalShortlisted += stat.totalShortlisted;
            formattedStats.totalSelected += stat.totalSelected;

            if (stat._id === 'Active') {
                formattedStats.activeJobs = stat.count;
            } else if (stat._id === 'Inactive') {
                formattedStats.inactiveJobs = stat.count;
            }
        });

        sendSuccess(res, 200, 'Dashboard statistics', { stats: formattedStats });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createJob,
    getCompanyJobs,
    getJobById,
    updateJob,
    deleteJob,
    toggleJobStatus,
    getJobStats,
    getDashboardStats
};
