const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/company/profileController');
const { isAuthenticated, isCompany } = require('../../middlewares/auth');

// All routes require authentication
router.use(isAuthenticated);
router.use(isCompany);

// Profile routes
router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);
router.get('/completion-status', profileController.getProfileCompletionStatus);

module.exports = router;
