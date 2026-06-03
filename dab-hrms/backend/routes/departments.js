const express = require('express');
const router = express.Router();
const { getDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/', isAuthenticated, getDepartments);
router.get('/:id', isAuthenticated, getDepartment);
router.post('/', isAuthenticated, isAdmin, createDepartment);
router.put('/:id', isAuthenticated, isAdmin, updateDepartment);
router.delete('/:id', isAuthenticated, isAdmin, deleteDepartment);

module.exports = router;
