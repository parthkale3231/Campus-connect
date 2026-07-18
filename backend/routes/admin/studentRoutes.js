const express = require('express');
const router = express.Router();
const studentController = require('../../controllers/admin/studentController');
const { isAuthenticated, isAdmin } = require('../../middlewares/auth');

router.use(isAuthenticated);
router.use(isAdmin);

router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentDetails);
router.post('/', studentController.createStudent);
router.put('/:id/status', studentController.updateStudentStatus);

module.exports = router;
