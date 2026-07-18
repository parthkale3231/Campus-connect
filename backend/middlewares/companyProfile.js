const { sendError } = require('../utils/responseHelper');

/**
 * Check if company profile is completed
 * Companies must complete profile before posting jobs
 */
const checkProfileCompleted = async (req, res, next) => {
    try {
        const Company = require('../models/Company');

        const company = await Company.findById(req.session.userId);

        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        if (!company.profileCompleted) {
            return sendError(res, 403, 'Please complete your company profile before posting job offers');
        }

        if (!company.canPostJobs()) {
            return sendError(res, 403, 'Your account is not eligible to post jobs. Please contact administrator.');
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    checkProfileCompleted
};
