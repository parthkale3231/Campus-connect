const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/user/profileController');
const { isAuthenticated, isStudent } = require('../../middlewares/auth');
const { uploadResume, handleUploadError } = require('../../middlewares/upload');

// All routes require authentication
router.use(isAuthenticated);
router.use(isStudent);

// Get complete profile
router.get('/', profileController.getProfile);

// Get profile completion status
router.get('/completion-status', profileController.getProfileCompletionStatus);

// Section 1: Personal Information
router.put('/personal-info', profileController.updatePersonalInfo);

// Section 2: Academic Details
router.put('/academic-details', profileController.updateAcademicDetails);

// Section 3: Skills & Interests
router.put('/skills-interests', profileController.updateSkillsAndInterests);

// Section 4: Projects & Experience
router.put('/projects-experience', profileController.updateProjectsAndExperience);

// Section 5: Career Preferences
router.put('/career-preferences', profileController.updateCareerPreferences);

// User Preferences (Settings)
router.put('/preferences', profileController.updatePreferences);

// Section 6: Resume Management
router.post('/resume', uploadResume, handleUploadError, profileController.uploadResume);
router.delete('/resume/:resumeId', profileController.deleteResume);
router.put('/resume/:resumeId/set-default', profileController.setDefaultResume);

module.exports = router;
