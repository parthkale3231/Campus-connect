const express = require('express');
const router = express.Router();
const applicationController = require('../../controllers/company/applicationController');
const { isAuthenticated, isCompany } = require('../../middlewares/auth');

// All routes require authentication
router.use(isAuthenticated);
router.use(isCompany);

// Application management routes
router.get('/', applicationController.getCompanyApplications);
router.get('/history', applicationController.getCompanyHistory);
router.post('/filter', applicationController.filterCandidates);
router.post('/bulk-update', applicationController.bulkUpdateStatus);
router.post('/direct-action', applicationController.directAction);
router.post('/bulk-direct-action', applicationController.bulkDirectAction);

router.get('/:id', applicationController.getApplicationDetails);
router.put('/:id/status', applicationController.updateApplicationStatus);
router.put('/:id/schedule-interview', applicationController.scheduleInterview);
router.put('/:id/feedback', applicationController.addFeedback);

module.exports = router;
