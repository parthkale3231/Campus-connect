const express = require('express');
const router = express.Router();
const applicationController = require('../../controllers/user/applicationController');
const { isAuthenticated, isStudent } = require('../../middlewares/auth');

// All routes require authentication
router.use(isAuthenticated);
router.use(isStudent);

// Application routes
router.post('/', applicationController.applyForJob);
router.get('/stats', applicationController.getApplicationStats);
router.get('/history', applicationController.getApplicationHistory);
router.get('/', applicationController.getMyApplications);
router.get('/:id', applicationController.getApplicationById);
router.delete('/:id', applicationController.withdrawApplication);

module.exports = router;
