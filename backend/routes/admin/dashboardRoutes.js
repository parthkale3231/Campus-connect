const express = require('express');
const router = express.Router();
const dashboardController = require('../../controllers/admin/dashboardController');
const { isAuthenticated, isAdmin } = require('../../middlewares/auth');

router.use(isAuthenticated);
router.use(isAdmin);

router.get('/stats', dashboardController.getStats);
router.get('/analytics', dashboardController.getAnalytics);

module.exports = router;
