const express = require('express');
const router = express.Router();
const jobController = require('../../controllers/company/jobController');
const { isAuthenticated, isCompany } = require('../../middlewares/auth');
const { validateJobCreation } = require('../../middlewares/validation');
const { checkProfileCompleted } = require('../../middlewares/companyProfile');

// All routes require authentication
router.use(isAuthenticated);
router.use(isCompany);

// Job management routes
router.post('/', checkProfileCompleted, validateJobCreation, jobController.createJob);
router.get('/', jobController.getCompanyJobs);
router.get('/dashboard/stats', jobController.getDashboardStats);
router.get('/:id', jobController.getJobById);
router.put('/:id', checkProfileCompleted, jobController.updateJob);
router.delete('/:id', jobController.deleteJob);
router.patch('/:id/status', jobController.toggleJobStatus);
router.get('/:id/stats', jobController.getJobStats);

module.exports = router;
