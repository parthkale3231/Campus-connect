const User = require('../../models/User');
const Company = require('../../models/Company');
const JobOffer = require('../../models/JobOffer');
const Application = require('../../models/Application');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Get Dashboard Statistics
 * @route GET /api/admin/dashboard/stats
 */
const getStats = async (req, res, next) => {
    try {
        console.log('[DASHBOARD] getStats called');
        console.log('[DASHBOARD] DB Name:', require('mongoose').connection.name);

        const counts = await Promise.all([
            User.countDocuments({ accountStatus: 'Active' }),
            Company.countDocuments({ accountStatus: 'Active' }),
            JobOffer.countDocuments({ status: 'active' }),
            Application.countDocuments(),
            Application.countDocuments({ status: 'selected' })
        ]);

        console.log('[DASHBOARD] Counts:', counts);

        const [
            totalStudents,
            totalCompanies,
            activeJobs,
            totalApplications,
            placedStudents
        ] = counts;

        sendSuccess(res, 200, 'Dashboard stats retrieved', {
            overview: {
                totalStudents,
                totalCompanies,
                activeJobs,
                totalApplications,
                placedStudents
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get Placement Analytics (Branch-wise, Company-wise)
 * @route GET /api/admin/dashboard/analytics
 */
const getAnalytics = async (req, res, next) => {
    try {
        // Branch-wise placement stats
        const branchStats = await Application.aggregate([
            { $match: { status: 'selected' } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'applicant',
                    foreignField: '_id',
                    as: 'student'
                }
            },
            { $unwind: '$student' },
            {
                $group: {
                    _id: '$student.department',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Top Hiring Companies
        const topCompanies = await Application.aggregate([
            { $match: { status: 'selected' } },
            {
                $group: {
                    _id: '$company',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'companies',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'companyDetails'
                }
            },
            { $unwind: '$companyDetails' },
            {
                $project: {
                    companyName: '$companyDetails.companyName',
                    count: 1
                }
            }
        ]);

        // Salary Statistics (Highest & Average Package)
        const salaryStats = await Application.aggregate([
            { $match: { status: 'selected' } },
            {
                $lookup: {
                    from: 'joboffers',
                    localField: 'jobOffer',
                    foreignField: '_id',
                    as: 'job'
                }
            },
            { $unwind: '$job' },
            {
                $group: {
                    _id: null,
                    highestPackage: { $max: '$job.compensation.amount' },
                    averagePackage: { $avg: '$job.compensation.amount' },
                    totalOffers: { $sum: 1 }
                }
            }
        ]);

        // Yearly Placement Trends (Mocked slightly if no historical data, but grouping by year)
        // Since we might not have much data, we'll group by year of createdAt
        const yearlyTrends = await Application.aggregate([
            { $match: { status: 'selected' } },
            {
                $group: {
                    _id: { $year: '$createdAt' },
                    placed: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } }
        ]);

        sendSuccess(res, 200, 'Analytics retrieved', {
            branchwisePlacements: branchStats,
            topHiringCompanies: topCompanies,
            salaryStats: salaryStats[0] || { highestPackage: 0, averagePackage: 0, totalOffers: 0 },
            yearlyTrends
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStats,
    getAnalytics
};
