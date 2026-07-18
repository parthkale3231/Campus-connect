const express = require('express');
const router = express.Router();
const authController = require('../../controllers/admin/authController');
const { isAuthenticated, isAdmin } = require('../../middlewares/auth');

// Public routes
router.post('/login', authController.login);

// Protected routes
router.use(isAuthenticated);
router.use(isAdmin);

router.get('/me', authController.getMe);
router.post('/logout', authController.logout);
router.put('/update-credentials', authController.updateCredentials);

module.exports = router;
