const Company = require('../../models/Company');
const JobOffer = require('../../models/JobOffer');
const Application = require('../../models/Application');
const { sendSuccess, sendError, sendPaginatedResponse } = require('../../utils/responseHelper');

/**
 * Get All Companies
 * @route GET /api/admin/companies
 */
const getAllCompanies = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, status, search } = req.query;
        const query = {};
        if (search) {
            query.companyName = { $regex: search, $options: 'i' };
        }
        if (status) query.accountStatus = status;

        console.log('Fetching companies with query:', query);

        const companies = await Company.find(query)
            .select('-password')
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        console.log(`Found ${companies.length} companies`);

        const total = await Company.countDocuments(query);

        sendPaginatedResponse(res, 200, 'Companies list retrieved', companies, {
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
 * Get Company Details
 * @route GET /api/admin/companies/:id
 */
const getCompanyDetails = async (req, res, next) => {
    try {
        const company = await Company.findById(req.params.id).select('-password');
        if (!company) return sendError(res, 404, 'Company not found');

        const jobOffers = await JobOffer.find({ company: company._id });

        // Count hired students
        const hiredCount = await Application.countDocuments({
            company: company._id,
            status: 'selected'
        });

        sendSuccess(res, 200, 'Company details retrieved', {
            company,
            jobOffers,
            hiredCount
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Company Status
 * @route PUT /api/admin/companies/:id/status
 */
const updateCompanyStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const company = await Company.findByIdAndUpdate(
            req.params.id,
            { accountStatus: status },
            { new: true }
        ).select('-password');

        if (!company) return sendError(res, 404, 'Company not found');

        sendSuccess(res, 200, 'Company status updated', { company });
    } catch (error) {
        next(error);
    }
};

/**
 * Create Company (Directly by Admin)
 * @route POST /api/admin/companies
 */
const createCompany = async (req, res, next) => {
    try {
        const { companyName, email, password, industry, location } = req.body;

        const existingCompany = await Company.findOne({ email });
        if (existingCompany) {
            return sendError(res, 400, 'Company with this email already exists');
        }

        const newCompany = await Company.create({
            companyName,
            email,
            password,
            industry,
            location,
            accountStatus: 'Active',
            isVerified: true,
            profileCompleted: false
        });

        // Don't send password back
        const companyData = newCompany.toObject();
        delete companyData.password;

        sendSuccess(res, 201, 'Company created successfully', { company: companyData });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllCompanies,
    getCompanyDetails,
    createCompany,
    updateCompanyStatus
};
