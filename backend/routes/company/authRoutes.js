const express = require('express');
const router = express.Router();
const authController = require('../../controllers/company/authController');
const { validateLogin } = require('../../middlewares/validation');
const { isAuthenticated, isCompany } = require('../../middlewares/auth');

// Public routes
router.post('/login', validateLogin, authController.login);
router.get('/session', authController.getSession);

// Protected routes
router.post('/logout', isAuthenticated, isCompany, authController.logout);
router.put('/update-password', isAuthenticated, isCompany, authController.updatePassword);

module.exports = router;
