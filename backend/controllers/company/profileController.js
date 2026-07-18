const Company = require('../../models/Company');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Get company profile
 * @route GET /api/company/profile
 */
const getProfile = async (req, res, next) => {
    try {
        const company = await Company.findById(req.session.userId);

        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        // Calculate profile completion
        const completion = company.calculateProfileCompletion();
        await company.save();

        const companyData = company.toSafeObject();

        sendSuccess(res, 200, 'Profile retrieved successfully', {
            company: companyData,
            profileCompletionPercentage: completion,
            canPostJobs: company.canPostJobs()
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update company profile
 * @route PUT /api/company/profile
 */
const updateProfile = async (req, res, next) => {
    try {
        const {
            companyName,
            industry,
            companyDescription,
            yearOfEstablishment,
            headOfficeLocation,
            websiteURL,
            contactPerson,
            companySize,
            companyType
        } = req.body;

        const company = await Company.findById(req.session.userId);

        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        // Update all fields
        if (companyName) company.companyName = companyName;
        if (industry) company.industry = industry;
        if (companyDescription) company.companyDescription = companyDescription;
        if (yearOfEstablishment) company.yearOfEstablishment = yearOfEstablishment;
        if (headOfficeLocation) company.headOfficeLocation = headOfficeLocation;
        if (websiteURL) company.websiteURL = websiteURL;
        if (contactPerson) company.contactPerson = contactPerson;
        if (companySize) company.companySize = companySize;
        if (companyType) company.companyType = companyType;

        // Calculate profile completion
        const completion = company.calculateProfileCompletion();
        await company.save();

        sendSuccess(res, 200, 'Profile updated successfully', {
            company: company.toSafeObject(),
            profileCompletionPercentage: completion,
            profileCompleted: company.profileCompleted,
            canPostJobs: company.canPostJobs()
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get profile completion status
 * @route GET /api/company/profile/completion-status
 */
const getProfileCompletionStatus = async (req, res, next) => {
    try {
        const company = await Company.findById(req.session.userId);

        if (!company) {
            return sendError(res, 404, 'Company not found');
        }

        const completion = company.calculateProfileCompletion();
        await company.save();

        const missingFields = [];
        if (!company.industry) missingFields.push('Industry');
        if (!company.companyDescription) missingFields.push('Company Description');
        if (!company.yearOfEstablishment) missingFields.push('Year of Establishment');
        if (!company.headOfficeLocation) missingFields.push('Head Office Location');
        if (!company.websiteURL) missingFields.push('Website URL');
        if (!company.contactPerson?.name) missingFields.push('Contact Person Name');
        if (!company.contactPerson?.email) missingFields.push('Contact Email');
        if (!company.contactPerson?.phone) missingFields.push('Contact Phone');
        if (!company.companySize) missingFields.push('Company Size');
        if (!company.companyType) missingFields.push('Company Type');

        sendSuccess(res, 200, 'Profile completion status', {
            profileCompletionPercentage: completion,
            profileCompleted: company.profileCompleted,
            canPostJobs: company.canPostJobs(),
            missingFields
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getProfileCompletionStatus
};
