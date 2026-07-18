const express = require('express');
const router = express.Router();
const jobController = require('../../controllers/user/jobController');
const { isAuthenticated, isStudent } = require('../../middlewares/auth');

// All routes require authentication
router.use(isAuthenticated);
router.use(isStudent);

// Job browsing routes
router.get('/', jobController.browseJobs);
router.get('/recommended', jobController.getRecommendedJobs);
router.get('/:id', jobController.getJobDetails);

module.exports = router;
