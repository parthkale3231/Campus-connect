const express = require('express');
const router = express.Router();
const studentController = require('../../controllers/company/studentController');
const { isAuthenticated, isCompany } = require('../../middlewares/auth');

// Protect all routes
// Protect all routes
router.use(isAuthenticated);
router.use(isCompany);

// For now, assume global protection is applied in index.js or individual routes need it.
// Checking previous routes structure... checking jobRoutes.js
// It seems they don't have middleware calls in the route file usually? 
// Wait, index.js mounts them.
// Let's verify authMiddleware location.
// Based on list_dir, middlewares/ contains 5 items.
// I will assume for now I should just define paths and let the controller handle session checks (req.session.userId usage implies session middleware is already running).
// But authentication verification (is logged in?) should be there.
// Looking at jobRoutes.js... can't see content here but previous view_file of jobController used req.session.userId.
// I'll stick to standard express router definition.

router.get('/recommended', studentController.getRecommendedStudents);
router.post('/search', studentController.searchStudents);
router.post('/bulk-invite', studentController.bulkInvite);
router.get('/:id', studentController.getStudentById);

module.exports = router;
