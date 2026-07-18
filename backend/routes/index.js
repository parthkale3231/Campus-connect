const express = require('express');
const router = express.Router();

// Import user routes
const userAuthRoutes = require('./user/authRoutes');
const userProfileRoutes = require('./user/profileRoutes');
const userJobRoutes = require('./user/jobRoutes');
const userApplicationRoutes = require('./user/applicationRoutes');

// Import company routes
const companyAuthRoutes = require('./company/authRoutes');
const companyProfileRoutes = require('./company/profileRoutes');
const companyJobRoutes = require('./company/jobRoutes');
const companyApplicationRoutes = require('./company/applicationRoutes');
const companyStudentRoutes = require('./company/studentRoutes');

// Health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'TPO Portal API is running',
        timestamp: new Date().toISOString()
    });
});

// Import admin routes
const adminRoutes = require('./admin');

// Mount user routes
router.use('/user/auth', userAuthRoutes);
router.use('/user/profile', userProfileRoutes);
router.use('/user/jobs', userJobRoutes);
router.use('/user/applications', userApplicationRoutes);

// Mount company routes
router.use('/company/auth', companyAuthRoutes);
router.use('/company/profile', companyProfileRoutes);
router.use('/company/jobs', companyJobRoutes);
router.use('/company/applications', companyApplicationRoutes);
router.use('/company/students', companyStudentRoutes);

// Mount admin routes
router.use('/admin', adminRoutes);

// 404 for API routes
router.use('*', (req, res) => {
    res.status(404).json({
        status: 'error',
        message: `API endpoint ${req.originalUrl} not found`
    });
});

module.exports = router;
