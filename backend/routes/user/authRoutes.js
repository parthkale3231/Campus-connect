const express = require('express');
const router = express.Router();
const authController = require('../../controllers/user/authController');
const { validateUserRegistration, validateLogin } = require('../../middlewares/validation');

// User authentication routes
router.post('/register', validateUserRegistration, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/logout', authController.logout);
router.get('/session', authController.getSession);

module.exports = router;
