const Application = require('../../models/Application');
const JobOffer = require('../../models/JobOffer');
const User = require('../../models/User');
const Company = require('../../models/Company');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Get all applications for company's job offers
 * @route GET /api/company/applications
 */
const getCompanyApplications = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { status, jobOfferId } = req.query;

        const filter = { company: companyId };
        if (status) filter.status = status;
        if (jobOfferId) filter.jobOffer = jobOfferId;

        const applications = await Application.find(filter)
            .populate('user', 'fullName email rollNumber department year academicDetails skillsAndInterests')
            .populate('jobOffer', 'jobTitle offerType department')
            .sort({ appliedAt: -1 });

        sendSuccess(res, 200, 'Applications retrieved successfully', {
            applications,
            count: applications.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single application details
 * @route GET /api/company/applications/:id
 */
const getApplicationDetails = async (req, res, next) => {
    try {
        const companyId = req.session.userId;

        const application = await Application.findOne({
            _id: req.params.id,
            company: companyId
        })
            .populate('user')
            .populate('jobOffer');

        if (!application) {
            return sendError(res, 404, 'Application not found');
        }

        // Mark as viewed
        if (!application.viewedByCompany) {
            application.viewedByCompany = true;
            application.viewedAt = new Date();
            await application.save();
        }

        sendSuccess(res, 200, 'Application details retrieved', { application });
    } catch (error) {
        next(error);
    }
};

/**
 * Update application status
 * @route PUT /api/company/applications/:id/status
 */
const updateApplicationStatus = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { status, notes } = req.body;

        console.log('[APP STATUS] Updating application:', req.params.id, 'to status:', status);

        if (!status) {
            return sendError(res, 400, 'Status is required');
        }

        const company = await Company.findById(companyId);

        const application = await Application.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!application) {
            console.error('[APP STATUS] Application not found:', req.params.id);
            return sendError(res, 404, 'Application not found');
        }

        console.log('[APP STATUS] Current status:', application.status, '→ New status:', status);

        application.status = status;
        application.lastUpdatedBy = company.contactPerson?.name || company.companyName;

        if (notes) {
            application.companyNotes = notes;
        }

        await application.save();

        // Populate for response
        await application.populate('user', 'fullName email rollNumber department year');
        await application.populate('jobOffer', 'jobTitle offerType department');

        console.log('[APP STATUS] Successfully updated to:', application.status);

        sendSuccess(res, 200, 'Application status updated successfully', { application });
    } catch (error) {
        console.error('[APP STATUS] Error:', error);
        next(error);
    }
};

/**
 * Schedule interview/test
 * @route PUT /api/company/applications/:id/schedule-interview
 */
const scheduleInterview = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { scheduledDate, scheduledTime, mode, location, instructions, duration } = req.body;

        console.log('[INTERVIEW] Scheduling interview for application:', req.params.id);
        console.log('[INTERVIEW] Details:', { scheduledDate, scheduledTime, mode, location, duration });

        if (!scheduledDate || !scheduledTime || !mode || !location) {
            return sendError(res, 400, 'Missing required fields: scheduledDate, scheduledTime, mode, location');
        }

        const company = await Company.findById(companyId);

        const application = await Application.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!application) {
            console.error('[INTERVIEW] Application not found:', req.params.id);
            return sendError(res, 404, 'Application not found');
        }

        console.log('[INTERVIEW] Current status:', application.status);

        application.status = 'Interview Scheduled';
        application.interviewDetails = {
            scheduledDate,
            scheduledTime,
            mode,
            location,
            instructions,
            duration
        };
        application.lastUpdatedBy = company.contactPerson?.name || company.companyName;

        await application.save();

        // Populate for response
        await application.populate('user', 'fullName email');
        await application.populate('jobOffer', 'jobTitle');

        console.log('[INTERVIEW] Successfully scheduled. New status:', application.status);

        sendSuccess(res, 200, 'Interview scheduled successfully', { application });
    } catch (error) {
        console.error('[INTERVIEW] Error:', error);
        next(error);
    }
};

/**
 * Add feedback to application
 * @route PUT /api/company/applications/:id/feedback
 */
const addFeedback = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { feedbackToStudent, companyNotes } = req.body;

        const application = await Application.findOne({
            _id: req.params.id,
            company: companyId
        });

        if (!application) {
            return sendError(res, 404, 'Application not found');
        }

        if (feedbackToStudent) application.feedbackToStudent = feedbackToStudent;
        if (companyNotes) application.companyNotes = companyNotes;

        await application.save();

        sendSuccess(res, 200, 'Feedback added successfully', { application });
    } catch (error) {
        next(error);
    }
};

/**
 * Filter candidates
 * @route POST /api/company/applications/filter
 */
const filterCandidates = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { jobOfferId, minCGPA, departments, years, skills } = req.body;

        const filter = { company: companyId };
        if (jobOfferId) filter.jobOffer = jobOfferId;

        const applications = await Application.find(filter)
            .populate('user')
            .populate('jobOffer', 'jobTitle');

        // Filter based on criteria
        let filteredApplications = applications.filter(app => {
            const user = app.user;

            if (minCGPA && user.academicDetails?.currentDegree?.currentCGPA < minCGPA) {
                return false;
            }

            if (departments?.length > 0 && !departments.includes(user.department)) {
                return false;
            }

            if (years?.length > 0 && !years.includes(user.year)) {
                return false;
            }

            if (skills?.length > 0) {
                const userSkills = [
                    ...(user.skillsAndInterests?.technicalSkills?.programmingLanguages || []),
                    ...(user.skillsAndInterests?.technicalSkills?.frameworks || []),
                    ...(user.skillsAndInterests?.technicalSkills?.technologies || [])
                ];
                const hasRequiredSkills = skills.some(skill => userSkills.includes(skill));
                if (!hasRequiredSkills) {
                    return false;
                }
            }

            return true;
        });

        sendSuccess(res, 200, 'Candidates filtered successfully', {
            applications: filteredApplications,
            count: filteredApplications.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Bulk update application status (shortlist multiple)
 * @route POST /api/company/applications/bulk-update
 */
const bulkUpdateStatus = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { applicationIds, status, notes } = req.body;

        const company = await Company.findById(companyId);
        const updatedBy = company.contactPerson?.name || company.companyName;

        const result = await Application.updateMany(
            { _id: { $in: applicationIds }, company: companyId },
            {
                $set: {
                    status,
                    lastUpdatedBy: updatedBy,
                    ...(notes && { companyNotes: notes })
                }
            }
        );

        sendSuccess(res, 200, 'Applications updated successfully', {
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get company history (Selected/Rejected applications)
 * @route GET /api/company/applications/history
 */
const getCompanyHistory = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { outcome, role, year, department, startDate, endDate } = req.query;

        const filter = {
            company: companyId,
            status: { $in: ['Selected', 'Rejected'] }
        };

        if (outcome) filter.status = outcome;

        if (startDate || endDate) {
            filter.appliedAt = {};
            if (startDate) filter.appliedAt.$gte = new Date(startDate);
            if (endDate) filter.appliedAt.$lte = new Date(endDate);
        }

        let applications = await Application.find(filter)
            .populate('user', 'fullName email rollNumber department year academicDetails skillsAndInterests projectsAndExperience')
            .populate('jobOffer', 'jobTitle offerType department')
            .sort({ updatedAt: -1 });

        // Additional filtering on populated fields
        if (role) {
            applications = applications.filter(app =>
                app.jobOffer?.jobTitle?.toLowerCase().includes(role.toLowerCase())
            );
        }

        if (year) {
            applications = applications.filter(app => app.user?.year === year);
        }

        if (department) {
            applications = applications.filter(app => app.user?.department === department);
        }

        sendSuccess(res, 200, 'Company history retrieved successfully', {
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

/**
 * Direct action (Hire/Schedule) for generic students (auto-create application)
 * @route POST /api/company/applications/direct-action
 */
const directAction = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { studentId, jobOfferId, status, interviewDetails, notes } = req.body;

        if (!studentId || !jobOfferId || !status) {
            return sendError(res, 400, 'Missing required fields');
        }

        // Check if application exists
        let application = await Application.findOne({
            user: studentId,
            jobOffer: jobOfferId
        });

        if (!application) {
            // Create new application
            application = new Application({
                user: studentId,
                jobOffer: jobOfferId,
                company: companyId,
                status: 'Applied', // Initial status
                resume: 'Direct Hire - Profile',
                coverLetter: 'Application created by company via direct action.'
            });
        }

        // Update status and details
        application.status = status;
        const company = await Company.findById(companyId);
        application.lastUpdatedBy = company.contactPerson?.name || company.companyName;

        if (interviewDetails) {
            application.interviewDetails = interviewDetails;
        }
        if (notes) {
            application.companyNotes = notes;
        }

        await application.save();

        sendSuccess(res, 200, 'Action completed successfully', { application });

    } catch (error) {
        next(error);
    }
};

/**
 * Bulk Direct Action (Hire/Shortlist multiple students)
 * @route POST /api/company/applications/bulk-direct-action
 */
const bulkDirectAction = async (req, res, next) => {
    try {
        const companyId = req.session.userId;
        const { studentIds, jobOfferId, status, notes } = req.body;

        if (!studentIds || !Array.isArray(studentIds) || !jobOfferId || !status) {
            return sendError(res, 400, 'Missing required fields or invalid data');
        }

        const company = await Company.findById(companyId);
        const updatedBy = company.contactPerson?.name || company.companyName;

        let processedCount = 0;

        // Process each student
        for (const studentId of studentIds) {
            let application = await Application.findOne({
                user: studentId,
                jobOffer: jobOfferId
            });

            if (!application) {
                application = new Application({
                    user: studentId,
                    jobOffer: jobOfferId,
                    company: companyId,
                    resume: 'Direct Action - Profile',
                    coverLetter: 'Application created by company via bulk action.'
                });
            }

            application.status = status;
            application.lastUpdatedBy = updatedBy;
            if (notes) application.companyNotes = notes;

            await application.save();
            processedCount++;
        }

        sendSuccess(res, 200, `Successfully processed ${processedCount} candidates`, { count: processedCount });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCompanyApplications,
    getApplicationDetails,
    updateApplicationStatus,
    scheduleInterview,
    addFeedback,
    filterCandidates,
    bulkUpdateStatus,
    getCompanyHistory,
    directAction,
    bulkDirectAction
};
