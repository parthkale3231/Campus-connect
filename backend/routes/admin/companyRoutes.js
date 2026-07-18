const express = require('express');
const router = express.Router();
const companyController = require('../../controllers/admin/companyController');
const { isAuthenticated, isAdmin } = require('../../middlewares/auth');

router.use(isAuthenticated);
router.use(isAdmin);

router.get('/', companyController.getAllCompanies);
router.get('/:id', companyController.getCompanyDetails);
router.post('/', companyController.createCompany);
router.put('/:id/status', companyController.updateCompanyStatus);

module.exports = router;
