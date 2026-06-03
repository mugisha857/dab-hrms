const express = require('express');
const router = express.Router();
const {
  getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee,
  getDashboardStats, getLeaveReport,
} = require('../controllers/employeeController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/stats/dashboard', isAuthenticated, getDashboardStats);
router.get('/reports/leave', isAuthenticated, getLeaveReport);
router.get('/', isAuthenticated, getEmployees);
router.get('/:id', isAuthenticated, getEmployee);
router.post('/', isAuthenticated, isAdmin, createEmployee);
router.put('/:id', isAuthenticated, isAdmin, updateEmployee);
router.delete('/:id', isAuthenticated, isAdmin, deleteEmployee);

module.exports = router;
